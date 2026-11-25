import mongoose from 'mongoose';
import { Business } from '@/models/Business.js';
import { Profile } from '@/models/Profile.js';
import { QRService } from '@/services/qrService.js';
import { PrintService } from '@/services/printService.js';

export async function getQrCode(req, res, next) {
  try {
    const { slug } = req.params;
    const { darkColor, lightColor } = req.query;

    const cleanSlug = slug.toLowerCase().trim();
    const isObjectId = mongoose.Types.ObjectId.isValid(cleanSlug);

    const business = await Business.findOne({
      $or: [
        { qrPermanentId: cleanSlug },
        { slug: cleanSlug },
        { previousSlugs: cleanSlug },
        ...(isObjectId ? [{ _id: cleanSlug }] : []),
      ],
      isActive: true,
    })
      .select('name slug qrPermanentId qrRedirectMode customRedirectUrl')
      .lean();

    if (!business) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found.' },
      });
    }

    // Dynamic QR encodes the permanent ID if available, or current slug
    const targetSlug = business.qrPermanentId || business.slug;

    const { url, svgString } = await QRService.generateSvg(targetSlug, {
      req,
      darkColor,
      lightColor,
    });

    const { dataUrl } = await QRService.generatePngDataUrl(targetSlug, {
      req,
      darkColor,
      lightColor,
      scale: 10,
    });

    res.json({
      success: true,
      data: {
        name: business.name,
        slug: business.slug,
        qrPermanentId: business.qrPermanentId,
        qrRedirectMode: business.qrRedirectMode || 'smart_review',
        customRedirectUrl: business.customRedirectUrl || '',
        targetUrl: url,
        nfcUrl: QRService.getProfileUrl(targetSlug, 'nfc', req),
        svg: svgString,
        pngDataUrl: dataUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getPrintTemplates(req, res, next) {
  try {
    const templates = PrintService.getTemplates();
    res.json({
      success: true,
      data: templates,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPrintLayout(req, res, next) {
  try {
    const { businessId, formatId } = req.params;

    const business = await Business.findById(businessId).lean();
    if (!business) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found.' },
      });
    }

    const profile = await Profile.findOne({ businessId }).lean();
    const { dataUrl } = await QRService.generatePngDataUrl(business.slug, {
      req,
      darkColor: profile?.branding?.accentColor || '#000000',
      scale: 12,
    });

    const layout = PrintService.getLayoutConfig(formatId, business, profile, dataUrl);

    res.json({
      success: true,
      data: layout,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomCardDesign(req, res, next) {
  try {
    const { businessId } = req.params;

    const business = await Business.findById(businessId).lean();
    if (!business) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found.' },
      });
    }

    const profile = await Profile.findOne({ businessId }).lean();
    const { dataUrl, url } = await QRService.generatePngDataUrl(business.slug, {
      req,
      darkColor: profile?.branding?.accentColor || '#000000',
      scale: 12,
    });

    const cardDesign = profile?.cardDesign || {
      isCustomHtml: false,
      formatPreset: 'acrylic_stand',
      widthMm: 105,
      heightMm: 148,
      bleedMm: 3,
      orientation: 'portrait',
      htmlTemplate: '',
      cssStyles: '',
    };

    // Replace placeholders with real business variables
    const nfcUrl = QRService.getProfileUrl(business.slug, 'nfc', req);
    let compiledHtml = cardDesign.htmlTemplate || '';
    let compiledCss = cardDesign.cssStyles || '';

    const replacements = {
      '{{qr_code}}': dataUrl,
      '{{business_name}}': business.name,
      '{{tagline}}': business.tagline || '',
      '{{category}}': business.category || '',
      '{{logo_url}}': profile?.branding?.logoUrl || '',
      '{{profile_url}}': url,
      '{{nfc_url}}': nfcUrl,
      '{{phone}}': business.phone || '',
      '{{whatsapp}}': business.whatsapp || '',
      '{{address}}': business.address?.fullAddress || '',
      '{{accent_color}}': profile?.branding?.accentColor || '#0F172A',
    };

    Object.entries(replacements).forEach(([placeholder, value]) => {
      compiledHtml = compiledHtml.replaceAll(placeholder, value || '');
      compiledCss = compiledCss.replaceAll(placeholder, value || '');
    });

    res.json({
      success: true,
      data: {
        cardDesign,
        compiledHtml,
        compiledCss,
        business: {
          name: business.name,
          slug: business.slug,
          tagline: business.tagline,
          category: business.category,
        },
        qrDataUrl: dataUrl,
        targetUrl: url,
        nfcUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}

