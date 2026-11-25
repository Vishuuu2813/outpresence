'use client';

import { useEffect, useMemo, useState } from 'react';
import { compileThemeHtml } from '@/lib/client/themeTemplates.js';
import { ReviewAssistantModal } from '@/components/profile/ReviewAssistantModal.jsx';

export function CustomThemeFrame({ business, profile, autoOpenReview = false }) {
  const [iframeHeight, setIframeHeight] = useState(900);

  const srcDoc = useMemo(() => {
    const baseHtml = compileThemeHtml({
      htmlTemplate: profile?.customDesign?.htmlTemplate || '',
      cssStyles: profile?.customDesign?.cssStyles || '',
      jsScript: profile?.customDesign?.jsScript || '',
      business,
      profile,
    });

    const resizeScript = `
      <script>
        (function() {
          function report() {
            var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight, 640);
            window.parent.postMessage({ type: 'OUTPRESENCE_FRAME_HEIGHT', height: h }, '*');
          }
          window.addEventListener('load', report);
          setTimeout(report, 150);
          setTimeout(report, 600);
          if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(report).observe(document.body);
          }
        })();
      </script>
    `;

    return /<\/body>/i.test(baseHtml)
      ? baseHtml.replace(/<\/body>/i, `${resizeScript}\n</body>`)
      : `${baseHtml}\n${resizeScript}`;
  }, [business, profile]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.data?.type === 'OUTPRESENCE_FRAME_HEIGHT' && Number(event.data.height) > 200) {
        setIframeHeight(Number(event.data.height));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div className="min-h-screen w-full bg-white">
      <iframe
        title={business?.name || 'Business Mini-Site'}
        srcDoc={srcDoc}
        sandbox="allow-scripts allow-popups allow-forms allow-top-navigation-by-user-activation"
        className="block w-full border-0"
        style={{ minHeight: '100vh', height: `${iframeHeight}px` }}
      />
      <ReviewAssistantModal
        business={business}
        config={profile?.sectionsConfig?.reviewAssistant || {}}
        hideTriggerButton
        autoOpen={autoOpenReview}
      />
    </div>
  );
}
