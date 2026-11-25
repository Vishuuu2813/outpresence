import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { resolvePublicOrigin } from "@/lib/env.js";
import { ArrowButton } from "@/components/landing/ArrowButton.jsx";
import { BentoRevealGrid, LandingHeader, ManifestoReveal, StackingCards } from "@/components/landing/LandingInteractive.jsx";
import { StoryOwnerPanel, StoryPagePanel, StoryReviewPanel } from "@/components/landing/StoryCardScenes.jsx";
import { BusinessPageVisual, PrintStudioVisual, ReportingVisual, ReviewFlowVisual } from "@/components/landing/BentoVisuals.jsx";
import { PROFILE_PORTRAITS, ProfileArt } from "@/components/landing/TestimonialProfiles.jsx";
import { TestimonialsSection } from "@/components/landing/TestimonialsMarquee.jsx";
import { FaqAccordion } from "@/components/landing/FaqAccordion.jsx";
import { CtaArrowOverlay } from "@/components/landing/CtaArrowOverlay.jsx";
import { LandingFooter } from "@/components/landing/LandingFooter.jsx";
import "./landing.css";

export const metadata = {
  title: {
    absolute: "OutPresence - AI Google Review Software, QR Stands & NFC Cards",
  },
  description:
    "Get more 5-star Google reviews from every visit. OutPresence combines custom QR stands, NFC tap cards, AI review drafting, and live local business pages.",
  keywords: [
    "OutPresence",
    "Google review software",
    "AI Google review assistant",
    "QR review stand",
    "NFC Google review card",
    "local SEO software",
    "Google Business Profile reviews",
    "reputation management for local businesses",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "OutPresence",
    title: "OutPresence - AI Google Review Software, QR Stands & NFC Cards",
    description:
      "Turn walk-in visits into 5-star Google reviews in seconds with custom QR stands, NFC tap cards, AI review drafts, and live business pages.",
    images: [
      {
        url: "/icons/og-logo.png",
        width: 1200,
        height: 630,
        alt: "OutPresence - AI Google Review Software, QR Stands & NFC Cards",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OutPresence - AI Google Review Software, QR Stands & NFC Cards",
    description:
      "Turn walk-in visits into 5-star Google reviews in seconds with custom QR stands, NFC tap cards, AI review drafts, and live business pages.",
    images: ["/icons/og-logo.png"],
  },
};

const FAQS = [
  {
    q: "Do customers need an app?",
    a: "No. They scan the stand or tap the card. Your page opens in the browser on their phone.",
  },
  {
    q: "How does the review helper work?",
    a: "They pick what they liked. We prepare a short draft they can edit in their own words and copy into Google.",
  },
  {
    q: "Can I change my page after it is printed?",
    a: "Yes. Change your hours, offers, photos, and links anytime. The printed stand and tap card keep working.",
  },
  {
    q: "Can I use my own logo?",
    a: "Yes. Upload your logo, choose a layout, and preview the stand before you print.",
  },
  {
    q: "What do I need for tap cards?",
    a: "You only need a phone that supports NFC. There is no extra reader and no app.",
  },
  {
    q: "How do I know what is working?",
    a: "Your dashboard shows scans, copied reviews, and the stand or card that brought each review in.",
  },
];

const DEMO_BRANDS = [
  { src: "/landing/brands/demo-brand-1.svg", name: "Local business partner 1" },
  { src: "/landing/brands/demo-brand-2.svg", name: "Local business partner 2" },
  { src: "/landing/brands/demo-brand-3.svg", name: "Local business partner 3" },
  { src: "/landing/brands/demo-brand-4.svg", name: "Local business partner 4" },
  { src: "/landing/brands/demo-brand-5.svg", name: "Local business partner 5" },
];

const MANIFESTO = "Local trust is earned at the counter. OutPresence makes the ask easy, keeps the page current, and turns the printed stand into a path to Google.";

function homeJsonLd() {
  const origin = resolvePublicOrigin();
  const pageTitle = "OutPresence - AI Google Review Software, QR Stands & NFC Cards";
  const pageDesc =
    "Get more 5-star Google reviews from every visit. OutPresence combines custom QR stands, NFC tap cards, AI review drafting, and live local business pages.";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": origin + "/#organization",
        name: "OutPresence",
        url: origin,
        logo: {
          "@type": "ImageObject",
          "@id": origin + "/#logo",
          url: origin + "/icons/icon-512x512.png",
          width: 512,
          height: 512,
        },
        image: origin + "/icons/og-logo.png",
        description:
          "AI Google review software, custom QR stands, NFC tap cards, and live local SEO business pages for cafes, clinics, salons, restaurants, and retail shops.",
        knowsAbout: [
          "Google Business Profile Reviews",
          "Local SEO",
          "QR Code Review Stands",
          "NFC Review Tap Cards",
          "Reputation Management",
        ],
      },
      {
        "@type": "WebSite",
        "@id": origin + "/#website",
        url: origin,
        name: "OutPresence",
        alternateName: "OutPresence Review Software",
        description: pageDesc,
        publisher: { "@id": origin + "/#organization" },
        inLanguage: "en-US",
      },
      {
        "@type": "WebPage",
        "@id": origin + "/#webpage",
        url: origin + "/",
        name: pageTitle,
        description: pageDesc,
        isPartOf: { "@id": origin + "/#website" },
        about: { "@id": origin + "/#organization" },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: origin + "/icons/og-logo.png",
          width: 1200,
          height: 630,
        },
        breadcrumb: { "@id": origin + "/#breadcrumb" },
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": origin + "/#breadcrumb",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: origin + "/",
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": origin + "/#software",
        name: "OutPresence",
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Reputation Management & Local SEO",
        operatingSystem: "Web, iOS, Android, Chrome Web NFC",
        url: origin,
        image: origin + "/icons/og-logo.png",
        publisher: { "@id": origin + "/#organization" },
        description:
          "A live local business page, AI review drafting assistant, custom printed QR stands, NFC tap cards, and scan-to-review analytics.",
        featureList: [
          "Live local business page with hours, contact links, and verified Google reviews",
          "AI-assisted review drafts customers can edit, copy, and post to Google in seconds",
          "Custom print studio for QR acrylic stands and CR80 PVC NFC tap cards",
          "Zero-app QR scan and NFC tap experience across iOS and Android",
          "Real-time scan, copy, and Google review conversion analytics",
        ],
      },
      {
        "@type": "HowTo",
        name: "How to collect more Google reviews with OutPresence",
        description:
          "Turn counter visits into verified Google reviews in three simple steps with a printed QR stand or NFC tap card.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Place the QR stand or NFC card at your counter",
            text: "A printed stand or tap card meets the customer at checkout. One scan opens your live business page with no app required.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Customers copy a ready-to-post review draft",
            text: "Guests pick what stood out, edit the draft in their own words, and tap once to copy and open Google Reviews.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Track scans and reviews in your dashboard",
            text: "See which counter stand or NFC tap card generated each scan, copy, and Google review click in real time.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": origin + "/#faq",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}
export default function LandingPage() {
  return (
    <div className="lp-landing">
      <link rel="preload" href="/fonts/schibsted-grotesk-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/instrument-serif-italic-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()) }} />
      <LandingHeader />
      <main>
        <section className="lp-hero" id="top" aria-labelledby="lp-hero-title">
          <div className="lp-hero__wash" aria-hidden="true" />
          <div className="lp-container lp-hero__inner">
            <div className="lp-hero__content">
              <h1 id="lp-hero-title" className="lp-hero__title">
                Growing
                <br className="lp-hero__break lp-hero__break--mobile" />
                {" "}local brands
                <br className="lp-hero__break lp-hero__break--desktop" />
                {" "}with
                <br className="lp-hero__break lp-hero__break--mobile" />
                {" "}<em className="lp-hero__serif">lasting presence</em>
              </h1>
              <p className="lp-hero__lede">At OutPresence, we help local businesses build a lasting presence with honest reviews, simple tools, and one live page.</p>
              <div className="lp-hero__actions">
                <ArrowButton href="/register">Book a demo</ArrowButton>
                <div className="lp-trust">
                  <ul className="lp-avatars" aria-label="Customer portraits">
                    {PROFILE_PORTRAITS.slice(0, 4).map((avatar, index) => (
                      <li key={`${avatar.style}-${index}`}>
                        <ProfileArt avatar={avatar} index={index} idPrefix="hero-trust" className="lp-avatar-art" />
                      </li>
                    ))}
                  </ul>
                  <div className="lp-trust__copy">
                    <span className="lp-trust__stars" role="img" aria-label="5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star key={star} aria-hidden="true" />
                      ))}
                    </span>
                    <p>Trusted by 1,000+ local businesses</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-brands" aria-label="Demo customer brands">
          <div className="lp-container">
            <div className="lp-brands__label">
              <span className="lp-brands__rule" aria-hidden="true" />
              <p>Loved by 1,000+ local businesses worldwide.</p>
              <span className="lp-brands__rule lp-brands__rule--right" aria-hidden="true" />
            </div>
            <div className="lp-marquee">
              <div className="lp-marquee__track">
                {[0, 1].map((group) => (
                  <div className="lp-marquee__group" key={group} aria-hidden={group === 1 ? "true" : undefined}>
                    {DEMO_BRANDS.map((brand) => (
                      <img key={brand.src + "-" + group} className="lp-marquee__logo" src={brand.src} alt={group === 0 ? brand.name : ""} width="144" height="32" loading="eager" />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="lp-section lp-story">
          <div className="lp-container">
            <div className="lp-section__head lp-section__head--center lp-story__head">
              <h2><span>One counter.</span> <span className="lp-story__serif">Three moments.</span></h2>
              <p>A guest notices the stand. Their words become a review. You see what brought them in.</p>
            </div>
            <StackingCards>
              <article className="lp-stack__card lp-stack__card--invitation">
                <div className="lp-stack__copy">
                  <div className="lp-stack__chapter"><span>01</span><span>The invitation</span></div>
                  <h3>The counter becomes the invitation.</h3>
                  <p>A printed stand meets the guest where they already are. One scan opens your live page, with no app and no searching.</p>
                </div>
                <div className="lp-stack__visual lp-stack__visual--scene">
                  <Image className="lp-story-photo" src="/stacked-card-images/card1.jpg" alt="A guest scanning a review stand while a barista and owner work behind the counter." fill sizes="(max-width: 640px) 280px, (max-width: 1024px) 100vw, 672px" quality={80} loading="lazy" fetchPriority="low" />
                  <StoryPagePanel />
                </div>
              </article>
              <article className="lp-stack__card lp-stack__card--words">
                <div className="lp-stack__copy">
                  <div className="lp-stack__chapter"><span>02</span><span>Their words</span></div>
                  <h3>The review still sounds like them.</h3>
                  <p>They pick what stood out, shape the draft in their own words, and copy it into Google when they are ready.</p>
                </div>
                <div className="lp-stack__visual lp-stack__visual--scene">
                  <Image className="lp-story-photo" src="/stacked-card-images/card2.jpg" alt="A guest shaping a review on her phone while the barista and owner work nearby." fill sizes="(max-width: 640px) 280px, (max-width: 1024px) 100vw, 672px" quality={80} loading="lazy" fetchPriority="low" />
                  <StoryReviewPanel />
                </div>
              </article>
              <article className="lp-stack__card lp-stack__card--result">
                <div className="lp-stack__copy">
                  <div className="lp-stack__chapter"><span>03</span><span>The result</span></div>
                  <h3>You see the review and where it came from.</h3>
                  <p>The review lands in your owner view beside the stand that brought the guest in. No guessing which print is working.</p>
                </div>
                <div className="lp-stack__visual lp-stack__visual--scene">
                  <Image className="lp-story-photo" src="/stacked-card-images/card3.jpg" alt="An owner and barista reviewing a newly arrived review on a tablet while the guest stands at the counter." fill sizes="(max-width: 640px) 280px, (max-width: 1024px) 100vw, 672px" quality={80} loading="lazy" fetchPriority="low" />
                  <StoryOwnerPanel />
                </div>
              </article>
            </StackingCards>
          </div>
        </section>

        <section className="lp-manifesto" aria-label="Why OutPresence">
          <div className="lp-container">
            <ManifestoReveal text={MANIFESTO} />
          </div>
        </section>

        <section id="features" className="lp-section lp-bento">
          <div className="lp-container">
            <div className="lp-section__head">
              <h2>Everything a customer needs, in one scan.</h2>
              <p>One page, one review flow, and one printed object. The dashboard keeps the rest in view.</p>
            </div>
            <BentoRevealGrid>
              <article className="lp-bento__card lp-bento__card--review">
                <div className="lp-bento__copy">
                  <h3>The review flow</h3>
                  <p>Customers pick what they liked, copy a short draft, and post it to Google.</p>
                </div>
                <div className="lp-bento__visual"><ReviewFlowVisual /></div>
              </article>
              <article className="lp-bento__card lp-bento__card--page">
                <div className="lp-bento__copy">
                  <h3>Your business page</h3>
                  <p>Hours, contact details, offers, and your latest reviews in one link.</p>
                </div>
                <div className="lp-bento__visual"><BusinessPageVisual /></div>
              </article>
              <article className="lp-bento__card lp-bento__card--print lp-bento__card--beam">
                <div className="lp-bento__copy">
                  <h3>Print studio</h3>
                  <p>Add a logo, choose a layout, and export a print-ready stand or card.</p>
                </div>
                <div className="lp-bento__visual"><PrintStudioVisual /></div>
              </article>
              <article className="lp-bento__card lp-bento__card--report">
                <div className="lp-bento__copy">
                  <h3>Simple reporting</h3>
                  <p>See scans, copied reviews, and which stand or card is being used.</p>
                </div>
                <div className="lp-bento__visual"><ReportingVisual /></div>
              </article>
            </BentoRevealGrid>
          </div>
        </section>

        <TestimonialsSection />

        <section id="faq" className="lp-section lp-faq" aria-labelledby="lp-faq-title">
          <div className="lp-container">
            <div className="lp-faq__layout">
              <div className="lp-faq__intro">
                <h2 id="lp-faq-title">FAQs</h2>
                <p className="lp-faq__subtitle">Your questions answered.</p>
                <p className="lp-faq__support">Still need help? <Link href="/register">Talk to our team</Link>.</p>
              </div>
              <div className="lp-faq__accordion-wrap"><FaqAccordion items={FAQS} /></div>
            </div>
          </div>
        </section>

        <section id="demo" className="lp-arrow-cta" data-arrow-cta aria-labelledby="lp-arrow-cta-title">
          <CtaArrowOverlay />
          <div className="lp-container lp-arrow-cta__layout">
            <div className="lp-arrow-cta__copy">
              <h2 id="lp-arrow-cta-title" className="lp-arrow-cta__title">
                <span>Make every</span>
                <span>counter visit</span>
                <span className="lp-arrow-cta__accent">count.</span>
              </h2>
              <p className="lp-arrow-cta__lede">Open the page, print the stand, and give customers an easy way to leave a review.</p>
            </div>
            <div className="lp-arrow-cta__action" data-arrow-cta-target>
              <ArrowButton href="/register">Book a demo</ArrowButton>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
