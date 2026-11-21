'use client';

/**
 * Client-side 1200x630 Landscape Banner Generator
 * Dynamically creates high-resolution branded marketing hero banners.
 */

export const CURATED_CATEGORY_BANNERS = {
  realestate: [
    { label: 'Modern Luxury Architecture Villa', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=630&fit=crop&q=80' },
    { label: 'Metropolitan High-Rise Towers', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=630&fit=crop&q=80' },
    { label: 'Designer Penthouse Living Room', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=630&fit=crop&q=80' },
  ],
  restaurant: [
    { label: 'Warm Atmospheric Dining Room', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=630&fit=crop&q=80' },
    { label: 'Artisanal Culinary Presentation', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&h=630&fit=crop&q=80' },
    { label: 'Cozy Espresso Cafe & Bakery', url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&h=630&fit=crop&q=80' },
  ],
  salon: [
    { label: 'Modern Luxury Salon & Hair Studio', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=630&fit=crop&q=80' },
    { label: 'Zen Spa & Aromatherapy Treatment', url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&h=630&fit=crop&q=80' },
  ],
  gym: [
    { label: 'High-Performance Training Facility', url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&h=630&fit=crop&q=80' },
    { label: 'Olympic Weightlifting & Functional Fitness', url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&h=630&fit=crop&q=80' },
  ],
  fitness: [
    { label: 'High-Performance Training Facility', url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&h=630&fit=crop&q=80' },
    { label: 'Olympic Weightlifting & Functional Fitness', url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&h=630&fit=crop&q=80' },
  ],
  hotel: [
    { label: '5-Star Resort Infinity Pool & Skyline', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=630&fit=crop&q=80' },
    { label: 'Grand Boutique Hotel Lounge', url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&h=630&fit=crop&q=80' },
  ],
  clinic: [
    { label: 'State-of-the-Art Medical Care Suite', url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&h=630&fit=crop&q=80' },
    { label: 'Premier Dental & Wellness Clinic', url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=630&fit=crop&q=80' },
  ],
  healthcare: [
    { label: 'State-of-the-Art Medical Care Suite', url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&h=630&fit=crop&q=80' },
    { label: 'Premier Dental & Wellness Clinic', url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=630&fit=crop&q=80' },
  ],
  auto: [
    { label: 'Exotic Automotive Detailing & Service', url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=1200&h=630&fit=crop&q=80' },
  ],
  automotive: [
    { label: 'Exotic Automotive Detailing & Service', url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=1200&h=630&fit=crop&q=80' },
  ],
  retail: [
    { label: 'High-End Luxury Fashion Boutique', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80' },
  ],
  clothing: [
    { label: 'High-End Luxury Fashion Boutique', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80' },
  ],
  services: [
    { label: 'Executive Boardroom & Corporate Hub', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=630&fit=crop&q=80' },
  ],
  tech: [
    { label: 'Modern Creative Agency Studio', url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=630&fit=crop&q=80' },
  ],
};

function drawRoundRect(ctx, x, y, width, height, radius, fill = true, stroke = false) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

export async function generate1200x630BrandedBanner({
  name = 'Business Name',
  category = 'Services',
  tagline = '',
  phone = '',
  website = '',
  fullAddress = '',
  accentColor = '#D97706',
  logoUrl = '',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const primaryAccent = accentColor || '#D97706';

  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, '#090D16');
  bgGrad.addColorStop(0.5, '#0F172A');
  bgGrad.addColorStop(1, '#050811');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 630);

  const glow = ctx.createRadialGradient(980, 180, 30, 980, 180, 500);
  glow.addColorStop(0, `${primaryAccent}66`);
  glow.addColorStop(0.4, `${primaryAccent}22`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  const glow2 = ctx.createRadialGradient(180, 520, 20, 180, 520, 380);
  glow2.addColorStop(0, `${primaryAccent}33`);
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 60; x < 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }
  for (let y = 60; y < 630; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  ctx.strokeStyle = `${primaryAccent}55`;
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, 30, 30, 1140, 570, 16, false, true);

  ctx.strokeStyle = primaryAccent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 60);
  ctx.lineTo(30, 30);
  ctx.lineTo(60, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1170, 570);
  ctx.lineTo(1170, 600);
  ctx.lineTo(1140, 600);
  ctx.stroke();

  const catLabel = (category || 'services').toUpperCase();
  const pillText = `✦  ${catLabel} EXCELLENCE`;
  ctx.font = 'bold 15px sans-serif';
  const pillWidth = ctx.measureText(pillText).width + 36;
  ctx.fillStyle = `${primaryAccent}28`;
  ctx.strokeStyle = primaryAccent;
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, 80, 75, pillWidth, 36, 18, true, true);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(pillText, 98, 98);

  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#F59E0B';
  ctx.fillText('★ ★ ★ ★ ★', 80 + pillWidth + 24, 98);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '14px sans-serif';
  ctx.fillText('5.0 Top Rated Business on Google', 80 + pillWidth + 140, 98);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 52px sans-serif';
  const cleanName = (name || 'Business Name').trim();
  const displayName = cleanName.length > 34 ? `${cleanName.substring(0, 32)}...` : cleanName;
  ctx.fillText(displayName, 80, 205);

  const displayTagline = tagline || 'Delivering exceptional customer experiences and trusted community service';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '22px sans-serif';
  const shortTagline = displayTagline.length > 68 ? `${displayTagline.substring(0, 65)}...` : displayTagline;
  ctx.fillText(shortTagline, 80, 255);

  let cardX = 80;
  const cards = [];
  if (phone) cards.push({ icon: '📞', label: 'Call / WhatsApp', val: phone });
  if (website) {
    try {
      const u = new URL(website.startsWith('http') ? website : `https://${website}`);
      cards.push({ icon: '🌐', label: 'Official Website', val: u.hostname });
    } catch {
      cards.push({ icon: '🌐', label: 'Official Website', val: website.substring(0, 22) });
    }
  }
  if (fullAddress) {
    cards.push({ icon: '📍', label: 'Verified Location', val: fullAddress.length > 28 ? `${fullAddress.substring(0, 26)}...` : fullAddress });
  }

  cards.slice(0, 3).forEach((c) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    drawRoundRect(ctx, cardX, 480, 300, 78, 12, true, true);

    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(c.icon, cardX + 16, 526);

    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(c.label.toUpperCase(), cardX + 54, 512);

    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(c.val, cardX + 54, 536);

    cardX += 320;
  });

  const boxSize = 170;
  const boxX = 940;
  const boxY = 150;

  if (logoUrl) {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = logoUrl;
        setTimeout(reject, 2500);
      });

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = `${primaryAccent}88`;
      ctx.lineWidth = 2;
      drawRoundRect(ctx, boxX, boxY, boxSize, boxSize, 20, true, true);
      const pad = 18;
      ctx.drawImage(img, boxX + pad, boxY + pad, boxSize - pad * 2, boxSize - pad * 2);
    } catch {
      ctx.fillStyle = `${primaryAccent}22`;
      ctx.strokeStyle = primaryAccent;
      ctx.lineWidth = 2;
      drawRoundRect(ctx, boxX, boxY, boxSize, boxSize, 20, true, true);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanName.charAt(0).toUpperCase() || '★', boxX + boxSize / 2, boxY + 110);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = `${primaryAccent}22`;
    ctx.strokeStyle = primaryAccent;
    ctx.lineWidth = 2;
    drawRoundRect(ctx, boxX, boxY, boxSize, boxSize, 20, true, true);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cleanName.charAt(0).toUpperCase() || '★', boxX + boxSize / 2, boxY + 110);
    ctx.textAlign = 'left';
  }

  return canvas.toDataURL('image/png');
}
