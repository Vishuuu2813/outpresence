import crypto from 'crypto';
import mongoose from 'mongoose';
import JSZip from 'jszip';
import { QrCodeAsset } from '@/models/QrCodeAsset.js';
import { Business } from '@/models/Business.js';
import { AuditLog } from '@/models/AuditLog.js';
import { QRService } from '@/services/qrService.js';
import { ENV } from '@/lib/env.js';

/**
 * Generate a cryptographically secure random alphanumeric code
 */
function generateRandomCode(prefix = 'qr_') {
  const cleanPrefix = (prefix || 'qr_').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const randomHex = crypto.randomBytes(4).toString('hex');
  return `${cleanPrefix}${randomHex}`;
}

/**
 * Super Admin: Generate bulk physical QR codes and NFC card identifiers
 */
export async function generateBulkQr(req, res, next) {
  try {
    const {
      count = 10,
      batchName = 'NFC Card Batch',
      groupName,
      cardType = 'nfc_card',
      prefix = 'qr_',
      notes = '',
    } = req.body;

    const effectiveGroup = (groupName || batchName || 'NFC Card Batch').trim();
    const numCount = Math.min(Math.max(parseInt(count, 10) || 1, 1), 500);
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const batchId = `BATCH-${dateStr}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    // Collect existing codes to guarantee uniqueness in this batch
    const existingAssets = await QrCodeAsset.find({}, 'code').lean();
    const existingBusinesses = await Business.find({}, 'qrPermanentId slug').lean();
    const takenCodes = new Set([
      ...existingAssets.map((a) => a.code.toLowerCase()),
      ...existingBusinesses.map((b) => (b.qrPermanentId || '').toLowerCase()).filter(Boolean),
      ...existingBusinesses.map((b) => (b.slug || '').toLowerCase()).filter(Boolean),
    ]);

    const newDocs = [];
    while (newDocs.length < numCount) {
      const code = generateRandomCode(prefix);
      if (!takenCodes.has(code)) {
        takenCodes.add(code);
        newDocs.push({
          code,
          batchId,
          batchName: effectiveGroup,
          groupName: effectiveGroup,
          cardType: cardType || 'nfc_card',
          status: 'unassigned',
          businessId: null,
          notes: (notes || '').trim(),
          createdBy: req.user?._id || null,
        });
      }
    }

    const created = await QrCodeAsset.insertMany(newDocs);

    await AuditLog.create({
      userId: req.user?._id,
      action: 'BULK_QR_GENERATED',
      resourceType: 'QrCodeAsset',
      details: {
        batchId,
        batchName: effectiveGroup,
        groupName: effectiveGroup,
        count: created.length,
        cardType,
      },
      ipAddress: req.ip || '',
    });

    res.status(201).json({
      success: true,
      message: `Successfully generated ${created.length} unique QR code identifiers.`,
      batchId,
      groupName: effectiveGroup,
      count: created.length,
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Get paginated list of QR assets with search and status filters
 */
export async function getBulkQrs(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 200);
    const skip = (page - 1) * limit;

    const { status, batchId, groupName, search, businessId } = req.query;

    const filter = {};

    if (status && ['assigned', 'unassigned', 'retired'].includes(status)) {
      filter.status = status;
    }

    if (batchId) {
      filter.batchId = batchId;
    }

    if (groupName && groupName.trim()) {
      const cleanGroup = groupName.trim();
      const groupCondition = [
        { groupName: cleanGroup },
        { batchName: cleanGroup },
      ];
      filter.$and = filter.$and || [];
      filter.$and.push({ $or: groupCondition });
    }

    if (businessId) {
      filter.businessId = businessId;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term, 'i');

      // Find matching businesses first for relational search
      const matchingBiz = await Business.find(
        { name: regex },
        '_id'
      ).lean();
      const matchingBizIds = matchingBiz.map((b) => b._id);

      const searchConditions = [
        { code: regex },
        { groupName: regex },
        { batchName: regex },
        { batchId: regex },
        { notes: regex },
        ...(matchingBizIds.length > 0 ? [{ businessId: { $in: matchingBizIds } }] : []),
      ];

      if (filter.$and) {
        filter.$and.push({ $or: searchConditions });
      } else {
        filter.$or = searchConditions;
      }
    }

    const [total, items, totalAll, totalAssigned, totalUnassigned, distinctBatches, distinctGroups] = await Promise.all([
      QrCodeAsset.countDocuments(filter),
      QrCodeAsset.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('businessId', 'name slug logoUrl category phone address qrPermanentId')
        .lean(),
      QrCodeAsset.countDocuments(),
      QrCodeAsset.countDocuments({ status: 'assigned' }),
      QrCodeAsset.countDocuments({ status: 'unassigned' }),
      QrCodeAsset.aggregate([
        { $group: { _id: '$batchId', batchName: { $first: '$batchName' }, count: { $sum: 1 }, createdAt: { $first: '$createdAt' } } },
        { $sort: { createdAt: -1 } },
      ]),
      QrCodeAsset.aggregate([
        {
          $project: {
            effectiveGroup: {
              $ifNull: [
                {
                  $cond: [
                    { $or: [{ $eq: ['$groupName', ''] }, { $eq: ['$groupName', null] }] },
                    null,
                    '$groupName',
                  ],
                },
                '$batchName',
                'General Group',
              ],
            },
            status: 1,
            scanCount: 1,
            createdAt: 1,
          },
        },
        {
          $group: {
            _id: '$effectiveGroup',
            name: { $first: '$effectiveGroup' },
            count: { $sum: 1 },
            assignedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'assigned'] }, 1, 0] },
            },
            unassignedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'unassigned'] }, 1, 0] },
            },
            totalScans: { $sum: { $ifNull: ['$scanCount', 0] } },
            createdAt: { $max: '$createdAt' },
          },
        },
        { $sort: { createdAt: -1 } },
      ]),
    ]);

    // Attach target URLs and NFC URLs to each item
    const domain = ENV.PUBLIC_PROFILE_DOMAIN || ENV.CLIENT_URL || 'https://fuserank.fuseonestudios.com';
    const baseUrl = domain.replace(/\/$/, '');

    const enrichedItems = items.map((item) => ({
      ...item,
      groupName: item.groupName || item.batchName || 'General Group',
      targetUrl: `${baseUrl}/p/${item.code}`,
      nfcUrl: `${baseUrl}/p/${item.code}?src=nfc`,
    }));

    res.json({
      success: true,
      data: enrichedItems,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
      stats: {
        total: totalAll,
        assigned: totalAssigned,
        unassigned: totalUnassigned,
        batchesCount: distinctBatches.length,
        groupsCount: distinctGroups.length,
      },
      groups: distinctGroups,
      batches: distinctBatches,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Get single QR code asset by ID with instant SVG & PNG preview with Google Logo
 */
export async function getBulkQrById(req, res, next) {
  try {
    const { id } = req.params;

    const asset = await QrCodeAsset.findById(id)
      .populate('businessId', 'name slug logoUrl category phone address qrPermanentId')
      .lean();

    if (!asset) {
      return res.status(404).json({
        success: false,
        error: { message: 'QR Code asset not found.' },
      });
    }

    const { url, svgString } = await QRService.generateSvg(asset.code, { withGoogleLogo: true });
    const { dataUrl } = await QRService.generatePngDataUrl(asset.code, { scale: 12, withGoogleLogo: true });

    res.json({
      success: true,
      data: {
        ...asset,
        groupName: asset.groupName || asset.batchName || 'General Group',
        targetUrl: url,
        nfcUrl: QRService.getProfileUrl(asset.code, 'nfc'),
        svg: svgString,
        pngDataUrl: dataUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Assign or update business and metadata for a QR asset
 */
export async function assignOrUpdateQr(req, res, next) {
  try {
    const { id } = req.params;
    const { businessId, cardType, notes, status, groupName } = req.body;

    const asset = await QrCodeAsset.findById(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        error: { message: 'QR Code asset not found.' },
      });
    }

    const previousBusinessId = asset.businessId ? asset.businessId.toString() : null;

    if (businessId === null || businessId === '' || businessId === 'unassigned') {
      // Unassigning
      asset.businessId = null;
      asset.status = 'unassigned';
      asset.assignedAt = null;
    } else if (businessId) {
      const business = await Business.findById(businessId);
      if (!business) {
        return res.status(404).json({
          success: false,
          error: { message: 'Selected business not found.' },
        });
      }

      asset.businessId = business._id;
      asset.status = 'assigned';
      asset.assignedAt = new Date();

      // Ensure business is linked with this QR code
      if (!business.qrPermanentId || business.qrPermanentId === asset.code) {
        business.qrPermanentId = asset.code;
        await business.save();
      }
    }

    if (cardType) asset.cardType = cardType;
    if (notes !== undefined) asset.notes = (notes || '').trim();
    if (groupName && groupName.trim()) {
      asset.groupName = groupName.trim();
      asset.batchName = groupName.trim();
    }
    if (status && ['assigned', 'unassigned', 'retired'].includes(status)) {
      asset.status = status;
    }

    await asset.save();

    await AuditLog.create({
      userId: req.user?._id,
      action: 'QR_ASSET_UPDATED',
      resourceType: 'QrCodeAsset',
      resourceId: asset._id.toString(),
      details: {
        code: asset.code,
        previousBusinessId,
        newBusinessId: asset.businessId,
        status: asset.status,
      },
      ipAddress: req.ip || '',
    });

    const populated = await QrCodeAsset.findById(asset._id)
      .populate('businessId', 'name slug logoUrl category phone address qrPermanentId')
      .lean();

    res.json({
      success: true,
      message: asset.businessId
        ? `Successfully assigned QR code ${asset.code} to business.`
        : `Successfully updated QR code ${asset.code}.`,
      data: {
        ...populated,
        groupName: populated.groupName || populated.batchName || 'General Group',
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Assign by entering or pasting unique QR Code ID directly (Used from Business Profile & Directory)
 */
export async function assignByCode(req, res, next) {
  try {
    const { code, businessId, notes, groupName } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'QR Code ID is required.' },
      });
    }

    if (!businessId) {
      return res.status(400).json({
        success: false,
        error: { message: 'Business ID is required.' },
      });
    }

    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found.' },
      });
    }

    const cleanCode = code.trim().toLowerCase();
    const effectiveGroup = (groupName || 'Direct Assigned Asset').trim();

    // Find existing asset or create it on the fly
    let asset = await QrCodeAsset.findOne({ code: cleanCode });

    if (!asset) {
      asset = new QrCodeAsset({
        code: cleanCode,
        batchName: effectiveGroup,
        groupName: effectiveGroup,
        batchId: `BATCH-DIRECT-${Date.now().toString(36).toUpperCase()}`,
        status: 'assigned',
        businessId: business._id,
        assignedAt: new Date(),
        notes: (notes || 'Linked directly via business profile').trim(),
        createdBy: req.user?._id || null,
      });
    } else {
      asset.businessId = business._id;
      asset.status = 'assigned';
      asset.assignedAt = new Date();
      if (notes) asset.notes = notes.trim();
      if (groupName) {
        asset.groupName = effectiveGroup;
        asset.batchName = effectiveGroup;
      }
    }

    await asset.save();

    // Update business's permanent ID to match
    business.qrPermanentId = cleanCode;
    await business.save();

    await AuditLog.create({
      userId: req.user?._id,
      action: 'QR_ASSIGNED_BY_CODE',
      resourceType: 'Business',
      resourceId: business._id.toString(),
      details: {
        code: cleanCode,
        businessName: business.name,
      },
      ipAddress: req.ip || '',
    });

    const populated = await QrCodeAsset.findById(asset._id)
      .populate('businessId', 'name slug logoUrl category phone address qrPermanentId')
      .lean();

    res.json({
      success: true,
      message: `Successfully linked QR Code "${cleanCode}" to ${business.name}!`,
      data: {
        asset: populated,
        business: {
          _id: business._id,
          name: business.name,
          slug: business.slug,
          qrPermanentId: business.qrPermanentId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Delete single QR asset
 */
export async function deleteBulkQr(req, res, next) {
  try {
    const { id } = req.params;

    const asset = await QrCodeAsset.findById(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        error: { message: 'QR Code asset not found.' },
      });
    }

    const code = asset.code;
    await QrCodeAsset.findByIdAndDelete(id);

    await AuditLog.create({
      userId: req.user?._id,
      action: 'QR_ASSET_DELETED',
      resourceType: 'QrCodeAsset',
      details: { code },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: `QR code ${code} deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Bulk Delete multiple QR assets by IDs or Group Name
 */
export async function bulkDeleteQr(req, res, next) {
  try {
    const { ids, groupName } = req.body;
    let filter = null;

    if (Array.isArray(ids) && ids.length > 0) {
      filter = { _id: { $in: ids } };
    } else if (groupName && groupName.trim()) {
      const cleanGroup = groupName.trim();
      filter = {
        $or: [
          { groupName: cleanGroup },
          { batchName: cleanGroup },
        ],
      };
    }

    if (!filter) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide either an array of QR IDs or a Group Name to delete.' },
      });
    }

    const assetsToDelete = await QrCodeAsset.find(filter, 'code').lean();
    const result = await QrCodeAsset.deleteMany(filter);

    await AuditLog.create({
      userId: req.user?._id,
      action: 'BULK_QR_DELETED',
      resourceType: 'QrCodeAsset',
      details: {
        deletedCount: result.deletedCount,
        sampleCodes: assetsToDelete.slice(0, 10).map((a) => a.code),
      },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} QR codes.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Assign selected QR assets to a Group
 */
export async function bulkAssignGroup(req, res, next) {
  try {
    const { ids, groupName } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please select at least one QR code to group.' },
      });
    }

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Group name is required.' },
      });
    }

    const cleanGroupName = groupName.trim();
    const result = await QrCodeAsset.updateMany(
      { _id: { $in: ids } },
      {
        $set: {
          groupName: cleanGroupName,
          batchName: cleanGroupName,
        },
      }
    );

    await AuditLog.create({
      userId: req.user?._id,
      action: 'BULK_QR_GROUP_ASSIGNED',
      resourceType: 'QrCodeAsset',
      details: {
        groupName: cleanGroupName,
        modifiedCount: result.modifiedCount,
      },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: `Successfully added ${result.modifiedCount} QR codes to group "${cleanGroupName}".`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Rename a group
 */
export async function renameGroup(req, res, next) {
  try {
    const { oldGroupName, newGroupName } = req.body;

    if (!oldGroupName || !newGroupName || !newGroupName.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Both old group name and new group name are required.' },
      });
    }

    const cleanOld = oldGroupName.trim();
    const cleanNew = newGroupName.trim();

    const result = await QrCodeAsset.updateMany(
      {
        $or: [
          { groupName: cleanOld },
          { batchName: cleanOld },
        ],
      },
      {
        $set: {
          groupName: cleanNew,
          batchName: cleanNew,
        },
      }
    );

    res.json({
      success: true,
      message: `Renamed group "${cleanOld}" to "${cleanNew}" (${result.modifiedCount} QR codes updated).`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Delete entire group and its QR codes
 */
export async function deleteGroup(req, res, next) {
  try {
    const { groupName } = req.body;

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Group name is required.' },
      });
    }

    const cleanName = groupName.trim();
    const result = await QrCodeAsset.deleteMany({
      $or: [
        { groupName: cleanName },
        { batchName: cleanName },
      ],
    });

    res.json({
      success: true,
      message: `Successfully deleted group "${cleanName}" and its ${result.deletedCount} QR codes.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Download QR Codes as a ZIP bundle with Google Logo centered
 */
export async function bulkDownloadQrZip(req, res, next) {
  try {
    const { ids, groupName, batchId, format = 'png' } = req.body;

    let filter = {};
    if (Array.isArray(ids) && ids.length > 0) {
      filter = { _id: { $in: ids } };
    } else if (groupName && groupName.trim()) {
      const cleanGroup = groupName.trim();
      filter = {
        $or: [
          { groupName: cleanGroup },
          { batchName: cleanGroup },
        ],
      };
    } else if (batchId && batchId.trim()) {
      filter = { batchId: batchId.trim() };
    }

    const items = await QrCodeAsset.find(filter)
      .populate('businessId', 'name slug category')
      .lean();

    if (!items || items.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'No QR code assets found matching your selection to download.' },
      });
    }

    const zip = new JSZip();
    const manifestRows = [
      ['QR_Code_ID', 'Target_URL', 'NFC_URL', 'Status', 'Business_Name', 'Group_Name', 'Hardware_Type', 'Scan_Count', 'File_Name'],
    ];

    const domain = ENV.PUBLIC_PROFILE_DOMAIN || ENV.CLIENT_URL || 'https://fuserank.fuseonestudios.com';
    const baseUrl = domain.replace(/\/$/, '');

    for (const item of items) {
      const code = item.code;
      const targetUrl = `${baseUrl}/p/${code}`;
      const nfcUrl = `${baseUrl}/p/${code}?src=nfc`;
      const bizName = item.businessId?.name
        ? item.businessId.name.replace(/[^a-zA-Z0-9_-]/g, '_')
        : 'unassigned';
      const group = item.groupName || item.batchName || 'General_Group';

      const fileBase = `QR_${code}_${bizName}`;

      if (format === 'png' || format === 'both') {
        // High-resolution 1024x1024 PNG with center Google 'G' icon badge
        const pngBuffer = await QRService.generatePngBuffer(code, {
          width: 1024,
          withGoogleLogo: true,
        });
        zip.file(`${fileBase}.png`, pngBuffer);
      }

      if (format === 'svg' || format === 'both') {
        const { svgString } = await QRService.generateSvg(code, {
          width: 600,
          withGoogleLogo: true,
        });
        zip.file(`${fileBase}.svg`, svgString);
      }

      manifestRows.push([
        `"${code}"`,
        `"${targetUrl}"`,
        `"${nfcUrl}"`,
        `"${item.status}"`,
        `"${item.businessId?.name || 'Unassigned'}"`,
        `"${group}"`,
        `"${item.cardType || 'nfc_card'}"`,
        item.scanCount || 0,
        `"${fileBase}.${format === 'svg' ? 'svg' : 'png'}"`,
      ]);
    }

    const manifestCsv = manifestRows.map((r) => r.join(',')).join('\n');
    zip.file('manifest.csv', manifestCsv);
    zip.file(
      'README.txt',
      `FuseRank Bulk QR Code Package\n` +
      `=============================\n` +
      `Total QR Codes: ${items.length}\n` +
      `Export Format: ${format.toUpperCase()}\n` +
      `Center Badge: Official Google 'G' Reviews Logo (High Error Correction 'H')\n` +
      `Usage: Physical NFC Smart Cards, Acrylic Standees, Wooden Tabletop Displays & Stickers\n`
    );

    const zipBuffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const filename = `FuseRank_Google_QR_Batch_${Date.now()}.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', zipBuffer.length);
    return res.send(zipBuffer);
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin: Sync all existing businesses' qrPermanentId into QrCodeAsset records
 */
export async function syncExistingBusinesses(req, res, next) {
  try {
    const businesses = await Business.find({ isActive: true }).select('name slug qrPermanentId').lean();

    let syncedCount = 0;
    for (const b of businesses) {
      const code = (b.qrPermanentId || `qr_${b._id.toString().slice(-8)}`).toLowerCase();

      const existing = await QrCodeAsset.findOne({ code });
      if (!existing) {
        await QrCodeAsset.create({
          code,
          batchId: 'BATCH-EXISTING',
          batchName: 'Existing Businesses',
          groupName: 'Existing Businesses',
          status: 'assigned',
          businessId: b._id,
          assignedAt: new Date(),
          cardType: 'acrylic_stand',
          notes: `Synced from existing business ${b.name}`,
          createdBy: req.user?._id || null,
        });
        syncedCount++;
      } else if (!existing.businessId) {
        existing.businessId = b._id;
        existing.status = 'assigned';
        existing.assignedAt = new Date();
        await existing.save();
        syncedCount++;
      }
    }

    res.json({
      success: true,
      message: `Successfully synchronized ${syncedCount} business QR codes into the batch inventory.`,
      syncedCount,
    });
  } catch (error) {
    next(error);
  }
}
