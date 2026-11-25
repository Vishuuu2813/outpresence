'use client';

/**
 * OutPresence — Default Theme Templates & Custom HTML/CSS Compiler
 * Empowers Admins to craft custom HTML/CSS themes or pick from modern presets.
 */

export const DEFAULT_THEME_TEMPLATES = [
  {
    id: 'editorial_light',
    name: 'Editorial Clean (Light & Restrained — Recommended)',
    description: 'Crisp light stone canvas, solid typography, 1px borders, SVG icons, zero gradients, zero emojis.',
    html: `<!-- Clean Editorial Light Theme (Zero Emojis, Zero Gradients) -->
<div class="page-shell">
  <header class="top-nav">
    <div class="nav-inner">
      <div class="brand-block">
        <span class="category-tag">{{category}}</span>
        <h1 class="brand-title">{{business_name}}</h1>
        <p class="brand-tagline">{{tagline}}</p>
      </div>
      <div class="verified-pill">
        <svg class="icon-svg" viewBox="0 0 20 20" fill="currentColor" width="13" height="13">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
        </svg>
        <span>Verified Business</span>
      </div>
    </div>
  </header>

  <div class="cover-section">
    <div class="cover-frame">
      <img src="{{cover_image}}" alt="{{business_name}}" class="cover-image" />
    </div>
  </div>

  <main class="main-body">
    <section class="portal-card review-hero-card">
      <div class="portal-meta">
        <span class="sub-label">Official Review Portal</span>
        <h2 class="portal-heading">Share Your Authentic Experience</h2>
        <p class="portal-subtext">Help our community discover genuine feedback. Tap below to compose an honest Google review assisted by AI in under 30 seconds.</p>
      </div>
      <div class="review-btn-wrapper">
        {{review_assistant_button}}
      </div>
    </section>

    <section class="portal-card">
      <h3 class="section-title">Direct Connections</h3>
      <div class="actions-grid">
        <a href="{{whatsapp_link}}" target="_blank" rel="noopener noreferrer" class="action-btn">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          <span>WhatsApp</span>
        </a>
        <a href="{{phone_link}}" class="action-btn">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span>Telephone</span>
        </a>
        <a href="{{maps_link}}" target="_blank" rel="noopener noreferrer" class="action-btn">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>Directions</span>
        </a>
      </div>
    </section>

    <section class="portal-card">
      <h3 class="section-title">About Us</h3>
      <p class="about-text">{{description}}</p>
      <div class="address-box">
        <svg class="address-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <span class="address-text">{{address}}</span>
      </div>
    </section>
  </main>

  <footer class="page-footer">
    <p>&copy; {{business_name}} &bull; Official Business Profile</p>
    <div class="op-footer-brand">
      <img src="{{outpresence_logo}}" alt="OutPresence" class="op-footer-logo" />
      <span>Powered by OutPresence</span>
    </div>
  </footer>
</div>`,
    css: `:root {
  --canvas: #F8F9FA;
  --surface: #FFFFFF;
  --border: #E8EAED;
  --border-strong: #DADCE0;
  --text-primary: #202124;
  --text-secondary: #5F6368;
  --text-muted: #80868B;
  --brand: {{accent_color}};
  --btn-primary-bg: #0057E7;
  --btn-primary-text: #FFFFFF;
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
body { background-color: var(--canvas); color: var(--text-primary); line-height: 1.5; -webkit-font-smoothing: antialiased; }
.page-shell { max-width: 640px; margin: 0 auto; min-height: 100vh; padding: 24px 16px 48px; }
.top-nav { padding-bottom: 20px; }
.nav-inner { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.category-tag { display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 6px; }
.brand-title { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; color: var(--text-primary); line-height: 1.2; }
.brand-tagline { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }
.verified-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; background: #E6F4EA; color: #008744; border: 1px solid rgba(0, 135, 68, 0.25); padding: 4px 10px; border-radius: 9999px; white-space: nowrap; }
.cover-section { margin-bottom: 20px; }
.cover-frame { width: 100%; height: 220px; border-radius: 14px; overflow: hidden; border: 1px solid var(--border); background: #F1F5F9; }
.cover-image { width: 100%; height: 100%; object-fit: cover; }
.main-body { display: flex; flex-direction: column; gap: 16px; }
.portal-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); }
.review-hero-card { border-color: #DADCE0; border-top: 3px solid #0057E7; background: #FFFFFF; }
.sub-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #0057E7; }
.portal-heading { font-size: 18px; font-weight: 800; color: var(--text-primary); margin: 6px 0; letter-spacing: -0.01em; }
.portal-subtext { font-size: 13px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 16px; }
.fuserank-review-btn, .fuseone-review-btn { display: flex; align-items: center; justify-content: center; width: 100%; padding: 13px 20px; background-color: var(--btn-primary-bg); color: var(--btn-primary-text); font-size: 13px; font-weight: 700; letter-spacing: 0.02em; border-radius: 10px; border: none; cursor: pointer; transition: opacity 0.15s ease, transform 0.15s ease; }
.fuserank-review-btn:hover, .fuseone-review-btn:hover { opacity: 0.92; transform: translateY(-1px); }
.section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 12px; }
.actions-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.action-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; color: var(--text-primary); text-decoration: none; font-size: 12px; font-weight: 600; transition: border-color 0.15s ease, background 0.15s ease; }
.action-btn:hover { border-color: var(--border-strong); background: #F8FAFC; }
.btn-icon { color: var(--text-muted); }
.about-text { font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 14px; }
.address-box { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; background: #F8FAFC; border: 1px solid var(--border); border-radius: 8px; font-size: 12px; color: var(--text-secondary); }
.address-icon { color: var(--text-muted); flex-shrink: 0; margin-top: 1px; }
.page-footer { text-align: center; padding-top: 32px; font-size: 11px; color: var(--text-muted); }
.op-footer-brand { display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; font-size: 11px; font-weight: 600; color: var(--text-secondary); }
.op-footer-logo { width: 16px; height: 16px; object-fit: contain; }`,
    js: `document.addEventListener('DOMContentLoaded', function() {
  console.log('Profile loaded: {{business_name}}');
});`,
  },
  {
    id: 'noir_luxe',
    name: 'Noir Luxe VIP (Gold & Obsidian)',
    description: 'High-contrast luxury theme with warm metallic accents, serif editorial headings, and clean cards.',
    html: `<div class="luxe-canvas">
  <header class="luxe-header">
    <div class="luxe-gold-strip"></div>
    <div class="luxe-cover-wrap">
      <img src="{{cover_image}}" alt="{{business_name}}" class="luxe-cover" />
    </div>
    <div class="luxe-meta">
      <span class="luxe-kicker">EXCLUSIVELY CURATED &bull; {{category}}</span>
      <h1 class="luxe-title">{{business_name}}</h1>
      <p class="luxe-sub">{{tagline}}</p>
    </div>
  </header>

  <main class="luxe-main">
    <div class="luxe-gold-card">
      <div class="luxe-badge">VERIFIED GUEST FEEDBACK</div>
      <h2 class="luxe-heading">Your Discerning Experience Matters</h2>
      <p class="luxe-desc">Share your genuine reflections on Google to guide future patrons. Draft effortlessly with AI.</p>
      {{review_assistant_button}}
    </div>

    <div class="luxe-row">
      <div class="luxe-box">
        <h3 class="luxe-box-title">Concierge & Contact</h3>
        <div class="luxe-links">
          <a href="{{whatsapp_link}}" target="_blank" class="luxe-link-item">WhatsApp Direct</a>
          <a href="{{phone_link}}" class="luxe-link-item">Telephone {{phone}}</a>
          <a href="{{maps_link}}" target="_blank" class="luxe-link-item">View on Google Maps</a>
        </div>
      </div>

      <div class="luxe-box">
        <h3 class="luxe-box-title">Our Presence</h3>
        <p class="luxe-about">{{description}}</p>
        <p class="luxe-addr">{{address}}</p>
      </div>
    </div>
  </main>
</div>`,
    css: `:root { --luxe-gold: #D4AF37; --luxe-gold-dark: #AA820A; --luxe-bg: #0A0A0A; --luxe-card: #141414; --luxe-border: #262626; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--luxe-bg); color: #F5F5F5; font-family: -apple-system, sans-serif; }
.luxe-canvas { max-width: 860px; margin: 0 auto; min-height: 100vh; padding-bottom: 50px; }
.luxe-gold-strip { height: 4px; background: linear-gradient(90deg, #D4AF37, #F3E5AB, #D4AF37); }
.luxe-cover-wrap { width: 100%; height: 260px; overflow: hidden; }
.luxe-cover { width: 100%; height: 100%; object-fit: cover; filter: brightness(0.85); }
.luxe-meta { padding: 30px 24px 10px; text-align: center; }
.luxe-kicker { font-size: 11px; letter-spacing: 0.2em; color: var(--luxe-gold); font-weight: 700; text-transform: uppercase; }
.luxe-title { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; font-size: 32px; margin: 10px 0 6px; color: #FFF; font-weight: 800; letter-spacing: -0.025em; }
.luxe-sub { color: #A3A3A3; font-size: 15px; }
.luxe-main { padding: 24px; display: flex; flex-direction: column; gap: 24px; }
.luxe-gold-card { background: var(--luxe-card); border: 1px solid var(--luxe-gold); border-radius: 16px; padding: 32px 24px; text-align: center; }
.luxe-badge { display: inline-block; font-size: 10px; letter-spacing: 0.15em; color: var(--luxe-gold); border: 1px solid var(--luxe-gold); padding: 4px 12px; border-radius: 30px; margin-bottom: 12px; }
.luxe-heading { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; font-size: 22px; font-weight: 700; color: #FFFFFF; margin-bottom: 8px; }
.luxe-desc { color: #A3A3A3; font-size: 13px; max-width: 480px; margin: 0 auto 20px; }
.fuserank-review-btn, .fuseone-review-btn { background: linear-gradient(135deg, #D4AF37 0%, #AA820A 100%); color: #000; font-weight: 700; font-size: 13px; padding: 14px 28px; border-radius: 30px; border: none; cursor: pointer; text-transform: uppercase; letter-spacing: 0.05em; }
.luxe-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.luxe-box { background: var(--luxe-card); border: 1px solid var(--luxe-border); border-radius: 16px; padding: 24px; }
.luxe-box-title { font-size: 12px; letter-spacing: 0.15em; color: var(--luxe-gold); text-transform: uppercase; margin-bottom: 16px; }
.luxe-links { display: flex; flex-direction: column; gap: 10px; }
.luxe-link-item { color: #E5E5E5; font-size: 13px; text-decoration: none; padding: 10px 14px; background: #1C1C1C; border-radius: 8px; border: 1px solid #333; }
.luxe-about { color: #A3A3A3; font-size: 13px; line-height: 1.6; margin-bottom: 12px; }
.luxe-addr { color: #737373; font-size: 12px; }`,
    js: '',
  },
  {
    id: 'warm_artisan',
    name: 'Warm Artisan & Organic Stone (Cafes & Boutiques)',
    description: 'Earthy cream canvas, warm terracotta, soft shadows, and clean modern typography.',
    html: `<div class="artisan-container">
  <div class="artisan-card hero">
    <div class="artisan-cover-wrap">
      <img src="{{cover_image}}" alt="{{business_name}}" class="artisan-cover" />
    </div>
    <div class="artisan-intro">
      <span class="artisan-tag">{{category}}</span>
      <h1 class="artisan-title">{{business_name}}</h1>
      <p class="artisan-tagline">{{tagline}}</p>
    </div>
  </div>

  <div class="artisan-card review-banner">
    <div class="artisan-stars">★ ★ ★ ★ ★</div>
    <h2>Authentic Customer Experiences</h2>
    <p>Enjoyed your time with us? Leave an honest review on Google with one tap.</p>
    {{review_assistant_button}}
  </div>

  <div class="artisan-grid">
    <div class="artisan-card">
      <h3>Get In Touch</h3>
      <div class="artisan-button-list">
        <a href="{{whatsapp_link}}" target="_blank" class="art-btn green">WhatsApp Chat</a>
        <a href="{{phone_link}}" class="art-btn">Call {{phone}}</a>
        <a href="{{maps_link}}" target="_blank" class="art-btn">Find Us on Map</a>
      </div>
    </div>

    <div class="artisan-card">
      <h3>About Our Space</h3>
      <p class="art-body">{{description}}</p>
      <div class="art-address">📍 {{address}}</div>
    </div>
  </div>
</div>`,
    css: `:root { --art-bg: #F7F5F0; --art-card: #FFFFFF; --art-primary: #C25E3A; --art-text: #2D2A26; --art-muted: #79716B; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--art-bg); color: var(--art-text); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.artisan-container { max-width: 820px; margin: 0 auto; padding: 24px 16px 60px; display: flex; flex-direction: column; gap: 20px; }
.artisan-card { background: var(--art-card); border-radius: 20px; padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.04); border: 1px solid rgba(0,0,0,0.06); }
.artisan-cover-wrap { width: 100%; height: 240px; border-radius: 14px; overflow: hidden; margin-bottom: 20px; }
.artisan-cover { width: 100%; height: 100%; object-fit: cover; }
.artisan-tag { display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--art-primary); letter-spacing: 0.08em; margin-bottom: 6px; }
.artisan-title { font-size: 28px; font-weight: 800; color: var(--art-text); letter-spacing: -0.02em; }
.artisan-tagline { font-size: 14px; color: var(--art-muted); margin-top: 4px; }
.review-banner { text-align: center; background: #FCF9F5; border-color: #EEDDCC; padding: 32px 20px; }
.artisan-stars { color: #E58C43; font-size: 18px; margin-bottom: 10px; }
.review-banner h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.review-banner p { font-size: 13px; color: var(--art-muted); max-width: 440px; margin: 0 auto 20px; }
.fuserank-review-btn, .fuseone-review-btn { background: var(--art-primary); color: #FFF; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 9999px; border: none; cursor: pointer; box-shadow: 0 4px 14px rgba(194, 94, 58, 0.25); }
.artisan-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.artisan-grid h3 { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--art-muted); margin-bottom: 16px; }
.artisan-button-list { display: flex; flex-direction: column; gap: 10px; }
.art-btn { display: block; text-align: center; padding: 11px 16px; border-radius: 12px; background: #F3EFEA; color: var(--art-text); text-decoration: none; font-size: 13px; font-weight: 600; }
.art-btn.green { background: #E9F4EE; color: #166534; }
.art-body { font-size: 13px; line-height: 1.6; color: #57534E; margin-bottom: 16px; }
.art-address { font-size: 12px; color: var(--art-muted); }`,
    js: '',
  },
  {
    id: 'cyber_neon',
    name: 'Cyber Neon Tech (Modern & Punchy)',
    description: 'Deep midnight obsidian with electric cyan & purple neon glows, sharp metric cards.',
    html: `<div class="cyber-container">
  <div class="cyber-header">
    <div class="cyber-hero">
      <img src="{{cover_image}}" alt="{{business_name}}" class="cyber-cover" />
      <div class="cyber-gradient"></div>
      <div class="cyber-badge-row">
        <span class="neon-pill">{{category}}</span>
        <span class="neon-pill live">&bull; LIVE PROFILE</span>
      </div>
      <h1 class="cyber-name">{{business_name}}</h1>
      <p class="cyber-tagline">{{tagline}}</p>
    </div>
  </div>

  <div class="cyber-card review-card">
    <div class="neon-stars">★★★★★</div>
    <h2 class="neon-title">LEAVE VERIFIED FEEDBACK</h2>
    <p class="neon-desc">Help real people discover authentic experiences with our guided AI review assistant.</p>
    {{review_assistant_button}}
  </div>

  <div class="cyber-grid">
    <div class="cyber-card">
      <h3 class="neon-subtitle">INSTANT TRANSMISSION</h3>
      <div class="cyber-links">
        <a href="{{whatsapp_link}}" target="_blank" class="cyber-btn cyan">WhatsApp Portal</a>
        <a href="{{phone_link}}" class="cyber-btn purple">Call {{phone}}</a>
        <a href="{{maps_link}}" target="_blank" class="cyber-btn">Navigation Link</a>
      </div>
    </div>

    <div class="cyber-card">
      <h3 class="neon-subtitle">DISPATCH & LOCATION</h3>
      <p class="cyber-text">{{description}}</p>
      <div class="cyber-addr">{{address}}</div>
    </div>
  </div>
</div>`,
    css: `:root { --neon-cyan: #06B6D4; --neon-purple: #A855F7; --cyber-bg: #030712; --cyber-card: #0F172A; --cyber-border: rgba(6, 182, 212, 0.2); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--cyber-bg); color: #F8FAFC; font-family: -apple-system, sans-serif; }
.cyber-container { max-width: 860px; margin: 0 auto; min-height: 100vh; padding: 20px 16px 60px; display: flex; flex-direction: column; gap: 20px; }
.cyber-hero { position: relative; height: 280px; border-radius: 20px; overflow: hidden; border: 1px solid var(--cyber-border); box-shadow: 0 0 30px rgba(6, 182, 212, 0.15); display: flex; flex-direction: column; justify-content: flex-end; padding: 24px; }
.cyber-cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.65); }
.cyber-gradient { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 20%, rgba(3,7,18,0.95) 100%); }
.cyber-badge-row { position: relative; z-index: 2; display: flex; gap: 8px; margin-bottom: 8px; }
.neon-pill { font-size: 10px; font-weight: 800; letter-spacing: 0.1em; color: var(--neon-cyan); background: rgba(6, 182, 212, 0.15); border: 1px solid var(--neon-cyan); padding: 3px 10px; border-radius: 6px; text-transform: uppercase; }
.neon-pill.live { color: #10B981; border-color: #10B981; background: rgba(16, 185, 129, 0.15); }
.cyber-name { position: relative; z-index: 2; font-size: 32px; font-weight: 800; }
.cyber-tagline { position: relative; z-index: 2; font-size: 14px; color: #94A3B8; }
.cyber-card { background: var(--cyber-card); border: 1px solid var(--cyber-border); border-radius: 16px; padding: 24px; }
.review-card { text-align: center; border-color: rgba(168, 85, 247, 0.4); }
.neon-stars { color: #F59E0B; font-size: 18px; margin-bottom: 8px; letter-spacing: 2px; }
.neon-title { font-size: 20px; font-weight: 800; letter-spacing: 0.05em; color: #FFF; margin-bottom: 6px; }
.neon-desc { font-size: 13px; color: #94A3B8; max-width: 480px; margin: 0 auto 20px; }
.fuserank-review-btn, .fuseone-review-btn { background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple)); color: #FFF; font-weight: 800; font-size: 14px; padding: 14px 28px; border-radius: 10px; border: none; cursor: pointer; text-transform: uppercase; letter-spacing: 0.05em; }
.cyber-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.neon-subtitle { font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: var(--neon-cyan); margin-bottom: 16px; }
.cyber-links { display: flex; flex-direction: column; gap: 10px; }
.cyber-btn { padding: 12px 16px; border-radius: 8px; text-decoration: none; font-size: 13px; font-weight: 700; text-align: center; border: 1px solid var(--cyber-border); color: #F8FAFC; background: rgba(255,255,255,0.03); }
.cyber-btn.cyan { border-color: var(--neon-cyan); background: rgba(6, 182, 212, 0.08); }
.cyber-btn.purple { border-color: var(--neon-purple); background: rgba(168, 85, 247, 0.08); }
.cyber-text { font-size: 13px; color: #94A3B8; line-height: 1.6; margin-bottom: 12px; }
.cyber-addr { font-size: 12px; color: #64748B; font-family: monospace; }`,
    js: '',
  },
];

export const AVAILABLE_TEMPLATE_TOKENS = [
  { token: '{{business_name}}', desc: 'Business Name', example: 'The Green Bowl' },
  { token: '{{slug}}', desc: 'URL Slug', example: 'the-green-bowl' },
  { token: '{{category}}', desc: 'Category', example: 'Restaurant & Café' },
  { token: '{{tagline}}', desc: 'Tagline', example: 'Artisanal Organic Bowls' },
  { token: '{{description}}', desc: 'About / Description', example: 'Welcome to our space...' },
  { token: '{{logo}}', desc: 'Logo Image URL', example: 'https://...' },
  { token: '{{cover_image}}', desc: 'Cover Image URL', example: 'https://...' },
  { token: '{{phone}}', desc: 'Phone Number (Formatted)', example: '+91 95480 33751' },
  { token: '{{phone_link}}', desc: 'Direct 1-Tap Dial Link', example: 'tel:+919548033751' },
  { token: '{{whatsapp}}', desc: 'WhatsApp Digits', example: '919548033751' },
  { token: '{{whatsapp_link}}', desc: 'Direct WhatsApp Chat Link', example: 'https://wa.me/919548033751' },
  { token: '{{address}}', desc: 'Full Physical Address', example: '100ft Road, Indiranagar, Bengaluru' },
  { token: '{{maps_link}}', desc: 'Google Maps Navigation & Directions Link', example: 'https://maps.app.goo.gl/...' },
  { token: '{{google_maps_url}}', desc: 'Direct Google Maps Link', example: 'https://maps.app.goo.gl/...' },
  { token: '{{google_review_url}}', desc: 'Direct Google Review Portal Link', example: 'https://g.page/...' },
  { token: '{{website}}', desc: 'Official Website URL', example: 'https://example.com' },
  { token: '{{email}}', desc: 'Business Email Address', example: 'hello@example.com' },
  { token: '{{email_link}}', desc: 'Email mailto: Link', example: 'mailto:hello@example.com' },
  { token: '{{instagram}}', desc: 'Instagram Profile URL', example: 'https://instagram.com/...' },
  { token: '{{accent_color}}', desc: 'Brand Accent Hex Color', example: '#0F172A' },
  { token: '{{review_assistant_button}}', desc: 'AI Review Assistant Button', example: '<button class="fuserank-review-btn">Write a Review</button>' },
];

export function generateAiPrompt(businessData = {}) {
  const name = businessData.name?.trim() || '[Business Name]';
  const category = businessData.category?.trim() || 'local_business';
  const tagline = businessData.tagline?.trim() || '[Short Brand Tagline]';
  const description = businessData.description?.trim() || '[Brief description of what makes this business special]';
  const phone = businessData.phone?.trim() || '';
  const whatsapp = businessData.whatsapp?.trim() || '';
  const address = businessData.fullAddress?.trim() || '';
  const mapsUrl = businessData.googleMapsUrl?.trim() || '';
  const reviewUrl = businessData.googleReviewUrl?.trim() || '';
  const website = businessData.website?.trim() || '';
  const email = businessData.email?.trim() || '';
  const instagram = businessData.instagram?.trim() || '';

  return `Act as a Senior Product Designer & Frontend Engineer. Create a clean, high-converting, mobile-first public business profile mini-site for "${name}" (${category}).

Return 3 SEPARATE raw code blocks ready to paste directly into OutPresence Studio tabs:
1) HTML: inner <body> markup ONLY (do NOT include <html>, <head>, <body>, or <style> tags)
2) CSS: pure CSS rules ONLY (do NOT wrap in <style>...</style> tags and do NOT use @import url(...); Google Fonts 'Plus Jakarta Sans' & 'Inter' are already loaded)
3) JAVASCRIPT: vanilla JS ONLY (do NOT wrap in <script>...</script> tags)

### Live Business Brief & Exact Dynamic Tokens
Always use these exact {{double_brace}} tokens verbatim wherever dynamic data belongs:
- Brand Name: "${name}" -> {{business_name}}
- Category: "${category}" -> {{category}}
- Tagline: "${tagline}" -> {{tagline}}
- About / Story: "${description}" -> {{description}}
- Brand Logo URL: {{logo}} (always add onerror="this.style.display='none'" so broken/empty logos hide silently)
- Cover Banner URL: {{cover_image}}
- Brand Accent Hex: {{accent_color}}
- Phone: ${phone || '{{phone}}'} -> href="{{phone_link}}"
- WhatsApp: ${whatsapp || '{{whatsapp}}'} -> href="{{whatsapp_link}}"
- Address: ${address || '{{address}}'} -> Directions href="{{maps_link}}"
- Google Rating: {{google_rating}} · Review Count: {{google_review_count}} -> Google Review href="{{google_review_url}}"
${website ? `- Website: ${website} -> {{website}}\n` : ''}${email ? `- Email: ${email} -> {{email_link}}\n` : ''}${instagram ? `- Instagram: ${instagram} -> {{instagram}}\n` : ''}- OutPresence Footer Mark: {{outpresence_logo}}
- Primary Review CTA: MUST render {{review_assistant_button}} verbatim (do NOT replace it with a custom anchor tag)

### Visual Quality & Typography Rules (Strictly Required)
1. Font Family: ONLY use 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif. NEVER use Instrument Serif, cursive fonts, or Georgia serif. Headlines bold (700/800) with -0.025em letter spacing; body 14-15px #334155 with 1.6 line-height.
2. Clean High-Trust Palette: Light #F8FAFC page background, crisp #FFFFFF cards with 1px solid #E2E8F0 hairline borders, subtle shadows (0 4px 18px rgba(15, 23, 42, 0.05)), deep slate text #0F172A, and cohesive accents using {{accent_color}}. No neon glow, no dark mud, no gradients overload.
3. Icons (IMPORTANT): NEVER use single-letter text placeholders (like "W" inside a green box) and NEVER use emojis. Draw crisp inline SVGs (width="18" height="18", stroke="currentColor" or official multi-color Google G SVG) for WhatsApp chat bubble, Phone handset, Map Pin, Globe, Copy icon, and 5 amber (#F59E0B) star SVGs.
4. Style the Primary Review Button Explicitly:
   Target .outpresence-review-btn, .fuserank-review-btn, button[data-action="review-assistant"] in CSS with:
   width: 100%; min-height: 50px; padding: 14px 20px; border-radius: 12px; border: none; background: {{accent_color}}; color: #FFFFFF; font-size: 15px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; box-shadow: 0 8px 20px -6px rgba(27, 102, 240, 0.45); transition: transform 150ms ease, opacity 150ms ease;
5. Crash-Proof Mobile Layout:
   - Container max-width: 600px; width: 100%; margin: 0 auto; padding: 16px 16px 48px;
   - All grids must collapse cleanly on 320px-390px screens (grid-template-columns: repeat(auto-fit, minmax(140px, 1fr))).
   - All buttons >= 46px height, clean active press scale(0.985), zero horizontal overflow.

### Sections to Design
1. Hero Card: Logo ({{logo}}), Category pill ({{category}}), Business Name ({{business_name}}), Tagline ({{tagline}}), Live Open/Closed JS status pill + {{google_rating}} badge, and 16:9 {{cover_image}} banner.
2. 5-Star Review Portal Card: 5 gold SVG stars + Google 'G' mark + inviting copy + {{review_assistant_button}} + subtle secondary link "Read Customer Reviews" ({{google_review_url}}).
3. Direct Connect Grid: 2x2 crisp tap cards for WhatsApp, Call {{phone}}, Get Directions ({{maps_link}}), and Website ({{website}} / hidden via JS if blank).
4. About & Location Card: Story ({{description}}), formatted {{address}} with a working "Copy Address" button that flips to "Copied!" for 2 seconds.
5. Minimal Footer: {{business_name}} + small OutPresence mark (<img src="{{outpresence_logo}}" alt="OutPresence" width="16" height="16" /> Powered by OutPresence).

Output ONLY the 3 clean code blocks (HTML, CSS, JAVASCRIPT).`;
}

function stripCodeFencesAndTagWrappers(raw = '', tagName = '') {
  if (!raw || typeof raw !== 'string') return '';
  let out = raw.trim();
  // Strip ```lang ... ``` markdown fences
  out = out.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/g, '').replace(/\r?\n?```\s*$/g, '').trim();
  if (tagName) {
    const openRe = new RegExp(`^<${tagName}\\b[^>]*>\\s*`, 'i');
    const closeRe = new RegExp(`\\s*</${tagName}>\\s*$`, 'i');
    out = out.replace(openRe, '').replace(closeRe, '').trim();
  }
  return out;
}

const GOOGLE_FONTS_LINK_HTML = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" />`;

function buildBaseSafetyCss(accentColor = '#1b66f0') {
  return `*, *::before, *::after { box-sizing: border-box; }
html, body { max-width: 100%; overflow-x: hidden; font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
img, svg, video { max-width: 100%; }
button, input, textarea, select { font-family: inherit; }
.outpresence-review-btn, .fuserank-review-btn, .fuseone-review-btn, #fuseRankReviewBtn, button[data-action="review-assistant"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  padding: 13px 20px;
  border: none;
  border-radius: 12px;
  background-color: ${accentColor || '#1b66f0'};
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.2;
  cursor: pointer;
  box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.28);
  transition: transform 150ms ease, opacity 150ms ease, box-shadow 150ms ease;
}
.outpresence-review-btn:hover, .fuserank-review-btn:hover, .fuseone-review-btn:hover, #fuseRankReviewBtn:hover, button[data-action="review-assistant"]:hover {
  opacity: 0.94;
  transform: translateY(-1px);
}
.outpresence-review-btn:active, .fuserank-review-btn:active, .fuseone-review-btn:active, #fuseRankReviewBtn:active, button[data-action="review-assistant"]:active {
  transform: scale(0.985);
}`;
}

function resolveThemeAssetUrl(rawUrl = '') {
  const value = String(rawUrl || '').trim();
  if (!value) return '';
  if (value.startsWith('data:') || value.startsWith('blob:')) return value;

  const origin =
    typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';

  // Normalize any /uploads/... URL (including stale localhost or preview domains)
  // onto the live page origin so sandboxed `about:srcdoc` iframes always load it.
  const uploadsIdx = value.indexOf('/uploads/');
  if (uploadsIdx !== -1) {
    const relativePath = value.slice(uploadsIdx);
    return origin ? `${origin}${relativePath}` : relativePath;
  }

  if (value.startsWith('/')) {
    return origin ? `${origin}${value}` : value;
  }

  return value;
}

export function compileThemeHtml({
  htmlTemplate = '',
  cssStyles = '',
  jsScript = '',
  business = {},
  profile = {},
}) {
  const name = business.name || 'Sample Business';
  const slug = business.slug || 'sample-business';
  const category = business.category || 'Local Business';
  const tagline = business.tagline || 'Experience Excellence & Authenticity';
  const description =
    business.description ||
    'Welcome to our business. We are committed to providing memorable service and authentic customer experiences.';
  const coverImage = resolveThemeAssetUrl(
    profile.branding?.coverImageUrl ||
      business.coverImageUrl ||
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'
  );
  const logo = resolveThemeAssetUrl(profile.branding?.logoUrl || business.logoUrl || '');
  const phone = business.phone || '';
  const whatsapp = business.whatsapp || '';
  const fullAddress = business.address?.fullAddress || business.fullAddress || '';
  const directMapsUrl = business.locationCoords?.googleMapsUrl || business.googleMapsUrl || '';
  const googleReviewUrl = business.googleReviewUrl || '#';
  const instagram = business.socialLinks?.instagram || business.instagram || '';
  const website = business.website || '';
  const email = business.email || '';
  const accentColor = profile.branding?.accentColor || business.accentColor || '#1b66f0';
  const outpresenceLogo = resolveThemeAssetUrl('/logo-transparent.png');

  const cleanPhoneDigits = phone.replace(/[^0-9+]/g, '');
  const phoneLink = cleanPhoneDigits ? `tel:${cleanPhoneDigits}` : '#';
  const cleanWaDigits = whatsapp.replace(/[^0-9]/g, '');
  const whatsappLink = cleanWaDigits ? `https://wa.me/${cleanWaDigits}` : '#';
  const mapsLink =
    directMapsUrl ||
    (fullAddress
      ? `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`
      : `https://maps.google.com/?q=${encodeURIComponent(name)}`);
  const emailLink = email ? `mailto:${email}` : '#';

  const reviewBtnHtml = `<button type="button" data-action="review-assistant" class="fuserank-review-btn fuseone-review-btn outpresence-review-btn" id="fuseRankReviewBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 5.9 6.4.6-4.8 4.2 1.4 6.3L12 15.8 6.4 19l1.4-6.3L3 8.5l6.4-.6L12 2z"/></svg><span>Write a Genuine Review with AI</span></button>`;

  let compiledHtml = stripCodeFencesAndTagWrappers(htmlTemplate || DEFAULT_THEME_TEMPLATES[0].html);
  let compiledCss = stripCodeFencesAndTagWrappers(cssStyles || DEFAULT_THEME_TEMPLATES[0].css, 'style');
  let compiledJs = stripCodeFencesAndTagWrappers(jsScript || '', 'script');

  // Hoist any CSS @import rules to the very top so they are never invalidated by preceding rules
  const importRules = [];
  compiledCss = compiledCss.replace(/@import\s+(?:url\([^)]+\)|['"][^'"]+['"])[^;]*;/gi, (match) => {
    importRules.push(match.trim());
    return '';
  });

  const replacements = {
    '{{business_name}}': name,
    '{{slug}}': slug,
    '{{category}}': category,
    '{{tagline}}': tagline,
    '{{description}}': description,
    '{{cover_image}}': coverImage,
    '{{logo}}': logo,
    '{{phone}}': phone || '+91 98765 43210',
    '{{phone_link}}': phoneLink,
    '{{whatsapp}}': whatsapp || '919876543210',
    '{{whatsapp_link}}': whatsappLink,
    '{{address}}': fullAddress || '100ft Road, Indiranagar, Bengaluru, India',
    '{{maps_link}}': mapsLink,
    '{{maps_url}}': mapsLink,
    '{{google_maps_url}}': mapsLink,
    '{{google_review_url}}': googleReviewUrl,
    '{{instagram}}': instagram,
    '{{website}}': website,
    '{{email}}': email,
    '{{email_link}}': emailLink,
    '{{accent_color}}': accentColor,
    '{{google_rating}}': business.googlePlaces?.rating ? String(business.googlePlaces.rating) : '5.0',
    '{{google_review_count}}': business.googlePlaces?.userRatingCount
      ? String(business.googlePlaces.userRatingCount)
      : '',
    '{{outpresence_logo}}': outpresenceLogo,
    '{{review_assistant_button}}': reviewBtnHtml,
  };

  for (const [token, value] of Object.entries(replacements)) {
    compiledHtml = compiledHtml.split(token).join(value || '');
    compiledCss = compiledCss.split(token).join(value || '');
    compiledJs = compiledJs.split(token).join(value || '');
  }

  // Build resilient final CSS block: hoisted @imports -> base safe defaults (incl. CTA fallback) -> theme CSS
  const finalCss = [importRules.join('\n'), buildBaseSafetyCss(accentColor), compiledCss]
    .filter(Boolean)
    .join('\n');

  compiledHtml = compiledHtml
    .replace(/<script\s+[^>]*src=["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/gi, '')
    .replace(/<link\s+[^>]*href=["'](?:\.\/)?style\.css["'][^>]*>/gi, '');

  const bridgeScript = `
    <script>
      (function() {
        document.addEventListener('click', function(e) {
          var btn = e.target.closest('[data-action="review-assistant"], #fuseRankReviewBtn, #fuseoneReviewBtn, .fuserank-review-btn, .fuseone-review-btn, .outpresence-review-btn, .review-btn');
          if (btn) {
            e.preventDefault();
            e.stopPropagation();
            window.parent.postMessage({ type: 'OUTPRESENCE_OPEN_REVIEW_MODAL' }, '*');
            window.parent.postMessage({ type: 'FUSERANK_OPEN_REVIEW_MODAL' }, '*');
            window.parent.postMessage({ type: 'FUSEONE_OPEN_REVIEW_MODAL' }, '*');
          }
        });
      })();
    </script>
  `;

  if (/<!DOCTYPE html>|<html[\s>]/i.test(compiledHtml)) {
    let output = compiledHtml;
    const headInject = `<meta name="referrer" content="no-referrer">\n${GOOGLE_FONTS_LINK_HTML}\n<style>\n${finalCss}\n</style>`;
    if (/<\/head>/i.test(output)) {
      output = output.replace(/<\/head>/i, `${headInject}\n</head>`);
    } else if (/<body[\s>]/i.test(output)) {
      output = output.replace(/<body([\s>])/i, `<head>${headInject}</head><body$1`);
    } else {
      output = `${headInject}\n${output}`;
    }

    const scripts = `${compiledJs.trim() ? `<script>\n${compiledJs}\n</script>` : ''}${bridgeScript}`;
    if (/<\/body>/i.test(output)) {
      output = output.replace(/<\/body>/i, `${scripts}\n</body>`);
    } else {
      output += scripts;
    }
    return output;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <title>${name}</title>
  ${GOOGLE_FONTS_LINK_HTML}
  <style>
${finalCss}
  </style>
</head>
<body>
${compiledHtml}
${compiledJs.trim() ? `<script>\n${compiledJs}\n</script>` : ''}
${bridgeScript}
</body>
</html>`.trim();
}
