'use client';

import { useEffect } from 'react';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Schibsted+Grotesk:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap';

/**
 * Loads Google Fonts asynchronously after hydration so slow/unreachable external
 * font servers never block initial page paint in local development or production.
 */
export function FontLoader() {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.querySelector('link[data-outpresence-fonts]')) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_HREF;
    link.setAttribute('data-outpresence-fonts', 'true');
    document.head.appendChild(link);
  }, []);

  return null;
}

export default FontLoader;
