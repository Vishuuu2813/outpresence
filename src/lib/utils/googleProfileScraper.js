import * as cheerio from 'cheerio';
import { generateProfileKeywords } from './reviewKeywordsDatabase.js';

export const CATEGORY_BANNERS = {
  realestate: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=630&fit=crop&q=80',
  restaurant: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=630&fit=crop&q=80',
  salon: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=630&fit=crop&q=80',
  gym: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&h=630&fit=crop&q=80',
  hotel: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=630&fit=crop&q=80',
  healthcare: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&h=630&fit=crop&q=80',
  clinic: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&h=630&fit=crop&q=80',
  automotive: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=1200&h=630&fit=crop&q=80',
  clothing: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80',
  retail: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80',
  services: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=630&fit=crop&q=80',
};

// Convert Google Hex CID to g.page review URL
export function hexCidToGPage(hexCid) {
  try {
    if (!hexCid) return null;
    const cleanHex = hexCid.replace(/^0x/i, '').padStart(16, '0');
    const bufHex = Buffer.from(cleanHex, 'hex');
    const reversed = Buffer.from(bufHex).reverse();
    const gBuf = Buffer.concat([Buffer.from([0x09]), reversed, Buffer.from([0x10, 0x11])]);
    const code = gBuf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    return 'https://g.page/r/' + code + '/review';
  } catch (_) {
    return null;
  }
}

// Convert decimal CID to g.page review URL
export function decimalCidToGPage(decCid) {
  try {
    if (!decCid) return null;
    const hex = BigInt(decCid).toString(16);
    return hexCidToGPage(hex);
  } catch (_) {
    return null;
  }
}

// Convert PlaceID (ChIJ...) to g.page review URL
export function placeIdToGPage(placeId) {
  if (!placeId || typeof placeId !== 'string' || !placeId.startsWith('ChIJ')) return null;
  try {
    const raw = placeId.slice(4);
    const pad = (4 - (raw.length % 4)) % 4;
    const b64 = raw + '='.repeat(pad);
    const buf = Buffer.from(b64.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    if (buf.length < 9) return null;
    const cidBytes = buf.subarray(buf.length - 8);
    const gBuf = Buffer.concat([Buffer.from([0x09]), cidBytes, Buffer.from([0x10, 0x11])]);
    const code = gBuf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    return 'https://g.page/r/' + code + '/review';
  } catch (_) {
    return null;
  }
}

/**
 * Follow HTTP redirect chain AND parse HTML body for JS-based redirects.
 * share.google links use JS redirects that HTTP redirect-follow cannot handle.
 */
async function resolveRedirectChain(startUrl, headers, maxHops) {
  maxHops = maxHops || 10;
  let currentUrl = startUrl;

  for (let i = 0; i < maxHops; i++) {
    let loc = null;
    let responseBody = '';

    try {
      const res = await fetch(currentUrl, {
        method: 'GET',
        headers: headers,
        redirect: 'manual',
      });

      loc = res.headers.get('location');

      if (!loc) {
        try { responseBody = await res.text(); } catch (_) {}

        // 1. Meta refresh tag
        const metaMatch = responseBody.match(/<meta[^>]+http-equiv=.?refresh.?[^>]+content=.?[^;]*;url=([^"'\s>]+)/i);
        if (metaMatch) loc = metaMatch[1].trim();

        // 2. window.location = "..." pointing to maps
        if (!loc) {
          const winLoc = responseBody.match(/window\.location(?:\.href)?\s*=\s*["']([^"']*google[^"']*maps[^"']+)["']/i)
            || responseBody.match(/window\.location(?:\.href)?\s*=\s*["']([^"']*maps\.app\.goo\.gl[^"']+)["']/i);
          if (winLoc) loc = winLoc[1];
        }

        // 3. og:url pointing to Maps
        if (!loc) {
          const ogUrl = responseBody.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i)
            || responseBody.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:url["']/i);
          if (ogUrl && (ogUrl[1].includes('google.com/maps') || ogUrl[1].includes('maps.app.goo.gl'))) {
            loc = ogUrl[1];
          }
        }

        // 4. canonical link pointing to Maps
        if (!loc) {
          const canonical = responseBody.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
          if (canonical && (canonical[1].includes('google.com/maps') || canonical[1].includes('maps.app.goo.gl'))) {
            loc = canonical[1];
          }
        }

        // 5. Inline Maps URL anywhere in body
        if (!loc) {
          const inline = responseBody.match(/(https?:\/\/(?:www\.)?google\.com\/maps\/place\/[^"'\s\\]+)/);
          if (inline) loc = inline[1];
        }

        if (!loc) return { finalUrl: currentUrl, html: responseBody };
      }
    } catch (_) {
      return { finalUrl: currentUrl, html: '' };
    }

    try {
      currentUrl = loc.startsWith('http') ? loc : new URL(loc, currentUrl).href;
    } catch (_) {
      return { finalUrl: currentUrl, html: '' };
    }

    // Unwrap consent redirects
    if (currentUrl.includes('continue=')) {
      try {
        const parsed = new URL(currentUrl);
        const cont = parsed.searchParams.get('continue');
        if (cont) currentUrl = decodeURIComponent(cont);
      } catch (_) {}
    }

    if (currentUrl.includes('/maps/place/') || currentUrl.includes('maps.app.goo.gl')) break;
  }

  return { finalUrl: currentUrl, html: '' };
}

// Extract business data from Google Maps HTML scripts
function extractFromMapsHtml(html, $) {
  const result = {
    phone: '',
    websiteUrl: '',
    googleReviewUrl: '',
    coverImageUrl: '',
  };

  // Phone: Google Maps embeds phone in JSON script data
  const phonePatterns = [
    /["\[](\+?91[-\s]?[6-9]\d{9})["\]]/,
    /["\[](\+?[6-9]\d{9})["\]]/,
    /["\[](\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4})["\]]/,
    /tel:\+?([0-9\-\s]{8,16})/,
    /"phone_number"\s*:\s*"([^"]+)"/,
    /"formatted_phone_number"\s*:\s*"([^"]+)"/,
    /,\"(\+?[6-9]\d{9})\",/,
  ];
  for (const pat of phonePatterns) {
    const m = html.match(pat);
    if (m) {
      const candidate = m[1].replace(/[\s\-]/g, '');
      const digits = candidate.replace(/\D/g, '');
      if (digits.length >= 10 && !candidate.startsWith('2024') && !candidate.startsWith('2025') && !candidate.startsWith('2026')) {
        result.phone = m[1].trim();
        break;
      }
    }
  }

  // Website and PlaceID from script tags
  const scripts = $('script').toArray().map(function(el) { return $(el).html(); }).filter(Boolean);
  for (const s of scripts) {
    if (!result.websiteUrl) {
      const webPatterns = [
        /"website"\s*:\s*"(https?:\/\/[^"]+)"/i,
        /"url"\s*:\s*"(https?:\/\/(?!(?:www\.)?google\.|maps\.|gstatic\.|fonts\.|schema\.org|youtube\.)[^"]+)"/i,
      ];
      for (const wp of webPatterns) {
        const wm = s.match(wp);
        if (wm && wm[1]) {
          try {
            const parsed = new URL(wm[1]);
            if (!parsed.hostname.includes('google') && !parsed.hostname.includes('gstatic')) {
              result.websiteUrl = 'https://' + parsed.hostname;
              break;
            }
          } catch (_) {}
        }
      }
    }

    if (!result.googleReviewUrl) {
      const placeIdMatch = s.match(/"(ChIJ[a-zA-Z0-9_-]{20,})"/);
      if (placeIdMatch) {
        result.googleReviewUrl = placeIdToGPage(placeIdMatch[1]) || ('https://search.google.com/local/writereview?placeid=' + placeIdMatch[1]);
      }
    }
    if (!result.googleReviewUrl) {
      const hexMatch = s.match(/0x[0-9a-fA-F]+:(0x[0-9a-fA-F]+)/);
      if (hexMatch) result.googleReviewUrl = hexCidToGPage(hexMatch[1]);
    }
  }

  // og:image as cover
  const ogImage = $('meta[property="og:image"]').attr('content');
  if (ogImage && !ogImage.includes('staticmap') && !ogImage.includes('maps.gstatic')) {
    const lower = ogImage.toLowerCase();
    if (!lower.includes('icon') && !lower.includes('logo') && !lower.includes('avatar') && !lower.includes('favicon')) {
      result.coverImageUrl = ogImage;
    }
  }

  return result;
}

function isInvalidTitle(t) {
  if (!t || typeof t !== 'string') return true;
  const lower = t.toLowerCase().trim();
  return (
    lower.length < 2 ||
    lower === 'google' ||
    lower === 'google search' ||
    lower === 'google maps' ||
    lower.includes('just a moment') ||
    lower.includes('attention required') ||
    lower.includes('access denied') ||
    lower.includes('403 forbidden') ||
    lower.includes('security check') ||
    lower.includes('cloudflare') ||
    lower.includes('duckduckgo') ||
    lower.includes('bot verification') ||
    lower.includes('are you human') ||
    lower.includes('captcha') ||
    lower.includes('404 not found') ||
    lower.includes('before you continue') ||
    lower.includes('sign in') ||
    lower.includes('accounts.google')
  );
}

export async function scrapeGoogleProfile(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    throw new Error('Please provide a Google Maps URL, website link, or business name.');
  }

  const input = rawInput.trim();
  const isUrl = input.startsWith('http://') || input.startsWith('https://');

  let businessName = '';
  let fullAddress = '';
  let phone = '';
  let whatsapp = '';
  let email = '';
  let websiteUrl = '';
  let instagram = '';
  let googleMapsUrl = '';
  let googleReviewUrl = '';
  let logoUrl = '';
  let coverImageUrl = '';
  let description = '';
  let tagline = '';
  let category = 'services';
  let accentColor = '#0F172A';

  const defaultHeaders = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
  };

  // Pre-parse business name from URL
  if (isUrl) {
    const rawPlaceMatch = input.match(/\/place\/([^\/\@?]+)/i);
    if (rawPlaceMatch) {
      const decoded = decodeURIComponent(rawPlaceMatch[1].replace(/\+/g, ' '));
      if (!isInvalidTitle(decoded)) businessName = decoded;
    }
    const rawQueryMatch = input.match(/[?&](?:q|query)=([^&]+)/i);
    if (!businessName && rawQueryMatch) {
      const decoded = decodeURIComponent(rawQueryMatch[1].replace(/\+/g, ' '));
      if (!decoded.startsWith('http') && !isInvalidTitle(decoded)) businessName = decoded;
    }
  }

  // =========================================================================
  // STEP 1: Resolve Google Maps / share.google / goo.gl links
  // =========================================================================
  const isGoogleLink = isUrl && (
    input.includes('google.com/maps') ||
    input.includes('maps.app.goo.gl') ||
    input.includes('goo.gl/maps') ||
    input.includes('g.page') ||
    input.includes('share.google')
  );

  if (isGoogleLink) {
    try {
      if (input.includes('g.page/r/')) {
        googleReviewUrl = input.includes('/review') ? input : (input.replace(/\/+$/, '') + '/review');
      }

      // Resolve all redirects including JS-based share.google redirects
      const resolved = await resolveRedirectChain(input, defaultHeaders, 10);
      let resolvedUrl = resolved.finalUrl;
      let mapsHtml = resolved.html;

      // Final fetch with redirect:follow to get actual Maps page
      try {
        const finalRes = await fetch(resolvedUrl, { headers: defaultHeaders, redirect: 'follow' });
        resolvedUrl = finalRes.url || resolvedUrl;
        mapsHtml = await finalRes.text();
      } catch (_) {}

      if (resolvedUrl.includes('google.com/maps') || resolvedUrl.includes('maps.google.com')) {
        googleMapsUrl = resolvedUrl;
      }

      const $ = cheerio.load(mapsHtml);

      // Business name from URL
      const placeMatch = resolvedUrl.match(/\/place\/([^\/\@?]+)/i);
      if (placeMatch) {
        const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
        if (!isInvalidTitle(decoded)) businessName = decoded;
      }

      // Business name from title
      if (!businessName) {
        const rawTitle = $('title').text() || $('meta[property="og:title"]').attr('content') || '';
        const clean = rawTitle
          .replace(/\s*[-|.]\s*Google Maps/gi, '')
          .replace(/^Google Maps\s*[-|.]\s*/gi, '')
          .replace(/^Google\s*[-|.]?\s*/gi, '')
          .trim();
        if (clean && !isInvalidTitle(clean)) businessName = clean;
      }

      // Extract phone, website, placeId from Maps HTML
      const extracted = extractFromMapsHtml(mapsHtml, $);
      if (!phone && extracted.phone) {
        phone = extracted.phone;
        whatsapp = phone.replace(/\D/g, '');
      }
      if (!websiteUrl && extracted.websiteUrl) websiteUrl = extracted.websiteUrl;
      if (!googleReviewUrl && extracted.googleReviewUrl) googleReviewUrl = extracted.googleReviewUrl;
      if (!coverImageUrl && extracted.coverImageUrl) coverImageUrl = extracted.coverImageUrl;

      // Review URL from URL patterns
      if (!googleReviewUrl) {
        const placeIdInUrl = resolvedUrl.match(/placeid=([a-zA-Z0-9_-]+)/i) || resolvedUrl.match(/(ChIJ[a-zA-Z0-9_-]{20,})/);
        if (placeIdInUrl) {
          googleReviewUrl = placeIdToGPage(placeIdInUrl[1]) || ('https://search.google.com/local/writereview?placeid=' + placeIdInUrl[1]);
        }
      }
      if (!googleReviewUrl) {
        const hexMatch = resolvedUrl.match(/!1s0x[0-9a-fA-F]+:(0x[0-9a-fA-F]+)/);
        if (hexMatch) googleReviewUrl = hexCidToGPage(hexMatch[1]);
      }
      if (!googleReviewUrl) {
        const ludocidMatch = resolvedUrl.match(/ludocid=([0-9]+)/) || resolvedUrl.match(/[?&]cid=([0-9]+)/);
        if (ludocidMatch) googleReviewUrl = decimalCidToGPage(ludocidMatch[1]);
      }

      // Address from og:description
      const ogDesc = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content');
      if (ogDesc && !ogDesc.includes('Find local businesses') && !ogDesc.includes('view maps') && !isInvalidTitle(ogDesc)) {
        description = ogDesc;
        fullAddress = ogDesc;
      }

    } catch (err) {
      console.warn('Google Maps resolver notice:', err.message);
    }

  } else if (isUrl && input.startsWith('ChIJ')) {
    googleReviewUrl = placeIdToGPage(input);
  } else if (isUrl) {
    websiteUrl = input;
  } else if (input.startsWith('ChIJ')) {
    googleReviewUrl = placeIdToGPage(input);
  } else {
    businessName = input;
  }

  // =========================================================================
  // STEP 2: DuckDuckGo search for phone, website, address
  // =========================================================================
  const searchQuery = (businessName || input) + ' contact phone address website';
  try {
    const ddgUrl = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(searchQuery);
    const ddgRes = await fetch(ddgUrl, { headers: defaultHeaders });
    const ddgHtml = await ddgRes.text();
    const $d = cheerio.load(ddgHtml);

    const snippets = [];
    $d('.result').each(function(_, el) {
      const title = $d(el).find('.result__title a').text().trim();
      const link = $d(el).find('.result__url').text().trim();
      const snippet = $d(el).find('.result__snippet').text().trim();
      if (snippet) snippets.push({ title: title, link: link, snippet: snippet });
    });

    for (const item of snippets) {
      const fullText = item.title + ' ' + item.snippet;

      // Phone extraction
      if (!phone) {
        const phoneMatch =
          fullText.match(/(?:Contact|Phone|Call|Mobile|Ph|Tel|Mob)?[:\s-]*(\+?91[-\s]?[6-9]\d{9})/i) ||
          fullText.match(/\b([6-9]\d{9})\b/) ||
          fullText.match(/(\+?\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{4})/);
        if (phoneMatch) {
          const cand = phoneMatch[1].trim();
          const digits = cand.replace(/\D/g, '');
          if (digits.length >= 10 && !cand.startsWith('2026') && !cand.startsWith('2025') && !cand.startsWith('2024')) {
            phone = cand;
            whatsapp = digits.length > 10 ? digits : ('91' + digits);
          }
        }
      }

      // Website URL
      if (!websiteUrl && item.link) {
        let rawLink = item.link.startsWith('http') ? item.link : ('https://' + item.link);
        try {
          const parsed = new URL(rawLink);
          const blocklist = ['facebook.com', 'justdial.com', 'magicpin.in', 'zomato.com', 'instagram.com', 'scribd.com', 'google.com', 'indiamart.com', 'sulekha.com', 'yellowpages.com', 'yelp.com'];
          if (!blocklist.some(function(b) { return parsed.hostname.includes(b); })) {
            websiteUrl = 'https://' + parsed.hostname;
          }
        } catch (_) {}
      }

      // Address
      if (!fullAddress) {
        const addrMatch = fullText.match(/Address[:\s]+([^.]+)/i);
        if (addrMatch && addrMatch[1].length > 10) fullAddress = addrMatch[1].trim();
      }

      // Description
      if (!description && item.snippet && (item.snippet.includes('Welcome to') || item.snippet.includes('specializes in') || item.snippet.includes('established'))) {
        description = item.snippet;
      }
    }
  } catch (ddgErr) {
    console.warn('Search extraction notice:', ddgErr.message);
  }

  // =========================================================================
  // STEP 3: Nominatim geocoding for address
  // =========================================================================
  if (businessName && (!fullAddress || fullAddress.length < 15)) {
    try {
      const nomUrl = 'https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(businessName) + '&format=json&addressdetails=1&limit=1';
      const nomRes = await fetch(nomUrl, { headers: { 'User-Agent': 'FuseRankReviews/1.0' } });
      const nomData = await nomRes.json();
      if (Array.isArray(nomData) && nomData[0]) {
        const item = nomData[0];
        if (!businessName) businessName = item.name;
        if (!fullAddress) fullAddress = item.display_name;

        const t = ((item.type || '') + ' ' + (item.class || '')).toLowerCase();
        if (/restaurant|cafe|fast_food|bar|food/.test(t)) category = 'restaurant';
        else if (/hotel|motel|resort|guest_house/.test(t)) category = 'hotel';
        else if (/shop|supermarket|mall|boutique/.test(t)) category = 'retail';
        else if (/hospital|clinic|pharmacy|dentist/.test(t)) category = 'healthcare';
        else if (/fitness|gym|sports_centre/.test(t)) category = 'gym';
        else if (/real_estate|commercial|estate_agent/.test(t)) category = 'realestate';

        if (!googleMapsUrl) {
          googleMapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(businessName + ' ' + (item.display_name || ''));
        }
      }
    } catch (nomErr) {
      console.warn('Nominatim geocode notice:', nomErr.message);
    }
  }

  // =========================================================================
  // STEP 4: Scrape official website for logo, email, Instagram, cover
  // =========================================================================
  if (websiteUrl) {
    try {
      const webRes = await fetch(websiteUrl, { headers: defaultHeaders, redirect: 'follow' });
      const webHtml = await webRes.text();
      const $w = cheerio.load(webHtml);

      if (!businessName) {
        const titleText = $w('title').text() || '';
        businessName = titleText.split(/[-|:]/)[0].trim();
      }

      if (!description) {
        description = $w('meta[name="description"]').attr('content') || $w('meta[property="og:description"]').attr('content') || '';
      }

      // Logo detection - priority order
      const logoCandidates = [];

      const ogImg = $w('meta[property="og:image"]').attr('content') || $w('meta[name="og:image"]').attr('content');
      if (ogImg) {
        const lower = ogImg.toLowerCase();
        if (lower.includes('logo') || lower.includes('icon') || lower.includes('brand') || lower.includes('avatar')) {
          logoCandidates.push(ogImg);
        }
      }

      // img tags with logo in src/alt/class/id
      $w('img').each(function(_, el) {
        const src = $w(el).attr('src') || $w(el).attr('data-src') || $w(el).attr('data-lazy-src');
        const alt = ($w(el).attr('alt') || '').toLowerCase();
        const cls = ($w(el).attr('class') || '').toLowerCase();
        const id = ($w(el).attr('id') || '').toLowerCase();
        if (src && (src.toLowerCase().includes('logo') || alt.includes('logo') || cls.includes('logo') || id.includes('logo'))) {
          logoCandidates.push(src);
        }
      });

      // apple-touch-icon (high-res square icon)
      $w('link[rel*="apple-touch-icon"]').each(function(_, el) {
        const href = $w(el).attr('href');
        if (href) logoCandidates.push(href);
      });

      // PNG/SVG/WebP icons (skip .ico)
      $w('link[rel*="icon"]').each(function(_, el) {
        const href = $w(el).attr('href');
        if (href && !href.toLowerCase().endsWith('.ico') && !href.toLowerCase().includes('favicon.ico')) {
          logoCandidates.push(href);
        }
      });

      // Resolve relative URLs, filter out .ico
      const resolvedLogos = logoCandidates
        .filter(Boolean)
        .map(function(u) {
          try { return u.startsWith('http') ? u : new URL(u, websiteUrl).href; } catch (_) { return null; }
        })
        .filter(function(u) { return u && !u.toLowerCase().endsWith('.ico') && !u.toLowerCase().includes('favicon.ico'); });

      if (resolvedLogos[0] && !logoUrl) {
        logoUrl = resolvedLogos[0];
      }

      // Google high-res favicon fallback when website has a valid hostname
      if (!logoUrl) {
        try {
          const u = new URL(websiteUrl);
          if (u.hostname) {
            logoUrl = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(u.hostname) + '&sz=256';
          }
        } catch (_) {}
      }

      // Banner from og:image (if not logo-like)
      if (ogImg && !coverImageUrl) {
        const lower = ogImg.toLowerCase();
        if (!lower.includes('icon') && !lower.includes('logo') && !lower.includes('favicon') && !lower.includes('avatar') && !lower.includes('symbol')) {
          coverImageUrl = ogImg.startsWith('http') ? ogImg : new URL(ogImg, websiteUrl).href;
        }
      }

      // Tel link
      if (!phone) {
        const telLink = $w('a[href^="tel:"]').first().attr('href');
        if (telLink) {
          phone = telLink.replace(/^tel:/i, '').trim();
          whatsapp = phone.replace(/\D/g, '');
        }
      }

      // WhatsApp link
      if (!whatsapp) {
        const waLink = $w('a[href*="wa.me"], a[href*="whatsapp.com"]').first().attr('href');
        if (waLink) {
          const waMatch = waLink.match(/(?:phone=|send\?phone=|\.me\/)([0-9+]+)/);
          if (waMatch) whatsapp = waMatch[1].replace(/\D/g, '');
        }
      }

      // Mailto
      if (!email) {
        const mailLink = $w('a[href^="mailto:"]').first().attr('href');
        if (mailLink) email = mailLink.replace(/^mailto:/i, '').split('?')[0].trim();
      }

      // Instagram
      if (!instagram) {
        const instaLink = $w('a[href*="instagram.com"]').first().attr('href');
        if (instaLink) instagram = instaLink;
      }
    } catch (webErr) {
      console.warn('Website scrape notice:', webErr.message);
    }
  }

  // Final logo fallback: Google Favicon on valid website hostname
  if (websiteUrl && !logoUrl) {
    try {
      const u = new URL(websiteUrl);
      if (u.hostname) {
        logoUrl = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(u.hostname) + '&sz=256';
      }
    } catch (_) {}
  }

  // =========================================================================
  // STEP 5: Category classification & accent colors
  // =========================================================================
  const allText = (businessName + ' ' + fullAddress + ' ' + description + ' ' + input).toLowerCase();

  if (/salon|spa|hair|beauty|parlour|makeup|barber|nails|facial|styling|grooming|skincare|haircare/.test(allText)) {
    category = 'salon'; accentColor = '#EC4899';
    tagline = tagline || 'Signature Styling & Premium Rejuvenation';
  } else if (/restaurant|cafe|dining|bistro|kitchen|pizza|burger|bake|coffee|bar|pub|food/.test(allText)) {
    category = 'restaurant'; accentColor = '#10B981';
    tagline = tagline || 'Artisanal Flavors & Warm Hospitality';
  } else if (/real estate|realty|property|housing|jameen|builder|flats|plots|villas/.test(allText)) {
    category = 'realestate'; accentColor = '#D97706';
    tagline = tagline || 'Your Trusted Channel Partner for Prime Properties';
  } else if (/gym|fitness|crossfit|workout|training|yoga/.test(allText)) {
    category = 'gym'; accentColor = '#EF4444';
    tagline = tagline || 'Transform Your Body & Elevate Strength';
  } else if (/hotel|resort|inn|suites|stay|lodge/.test(allText)) {
    category = 'hotel'; accentColor = '#6366F1';
    tagline = tagline || 'World-Class Comfort & Iconic Hospitality';
  } else if (/\b(dental|dentist|doctor|physician|clinic|hospital|ortho|ayurved|homeopath|diagnostic|pathology)\b/.test(allText)) {
    category = 'clinic'; accentColor = '#0EA5E9';
    tagline = tagline || 'Compassionate Care & Trusted Clinical Excellence';
  } else if (/auto|car|motors|garage|mechanic|detailing|tires/.test(allText)) {
    category = 'automotive'; accentColor = '#F59E0B';
    tagline = tagline || 'Precision Service & Automotive Excellence';
  } else if (/cloth|wear|boutique|fashion|ethnic|jewel|store|shop|retail|mart/.test(allText)) {
    category = 'clothing'; accentColor = '#8B5CF6';
    tagline = tagline || 'Curated Quality & Exclusive Collections';
  } else {
    category = 'services'; accentColor = '#0F172A';
    tagline = tagline || 'Professional Excellence & Tailored Solutions';
  }

  const cleanName = (businessName || input).trim();
  const slug = cleanName
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

  if (!googleMapsUrl) {
    googleMapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cleanName + (fullAddress ? (' ' + fullAddress) : ''));
  }

  if (!googleReviewUrl) {
    googleReviewUrl = 'https://www.google.com/search?q=' + encodeURIComponent(cleanName + ' reviews');
  }

  if (!description) {
    description = 'Welcome to ' + cleanName + '. We take immense pride in delivering top-tier experiences, dependable service, and authentic customer care to our valued clients.';
  }

  if (!coverImageUrl) {
    coverImageUrl = CATEGORY_BANNERS[category] || CATEGORY_BANNERS.services;
  }

  const reviewKeywords = generateProfileKeywords({
    name: cleanName,
    category: category,
    fullAddress: fullAddress,
    description: description,
    tagline: tagline,
    website: websiteUrl,
  });

  return {
    success: true,
    data: {
      name: cleanName,
      slug: slug,
      category: category,
      tagline: tagline,
      description: description,
      phone: phone || '',
      whatsapp: whatsapp || (phone ? phone.replace(/\D/g, '') : ''),
      email: email || '',
      website: websiteUrl || '',
      instagram: instagram || '',
      fullAddress: fullAddress || '',
      googleMapsUrl: googleMapsUrl,
      googleReviewUrl: googleReviewUrl,
      accentColor: accentColor,
      logoUrl: logoUrl || '',
      coverImageUrl: coverImageUrl || '',
      reviewKeywords: reviewKeywords,
    },
  };
}
