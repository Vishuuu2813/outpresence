import { Clock, Mail, MapPin, Star } from 'lucide-react';
import { QuickActions } from '@/components/profile/QuickActions.jsx';
import { ReviewAssistantModal } from '@/components/profile/ReviewAssistantModal.jsx';
import { CustomThemeFrame } from '@/components/profile/CustomThemeFrame.jsx';
import { BUSINESS_CATEGORIES } from '@/constants/index.js';

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

// Used when a business has no Profile document yet, so a fresh tenant still renders.
const DEFAULT_SECTIONS = {
  hero: { enabled: true, ctaText: 'Share Your Experience' },
  about: { enabled: true, title: 'Our Story', content: '', highlights: [] },
  services: { enabled: false, title: 'Services & Offerings', items: [] },
  productsMenu: { enabled: false, title: 'Featured Specialties', items: [] },
  gallery: { enabled: true, title: 'Atmosphere & Moments', images: [] },
  quickActions: { enabled: true },
  locationHours: { enabled: true, title: 'Visit Us' },
  reviewAssistant: {
    enabled: true,
    title: 'Share Your Genuine Experience',
    subtitle: 'Help others discover us by expressing your authentic visit in your own words.',
    buttonText: 'Write a Review',
    promptGuidance: 'Mention what you enjoyed, the service, or your favorite item.',
  },
};

function sectionsOf(profile) {
  const configured = profile?.sectionsConfig || {};
  return Object.fromEntries(
    Object.entries(DEFAULT_SECTIONS).map(([key, defaults]) => [
      key,
      { ...defaults, ...(configured[key] || {}) },
    ])
  );
}

function categoryLabel(category) {
  return BUSINESS_CATEGORIES.find((entry) => entry.id === category)?.label || category || 'Local business';
}

function orderedHours(openingHours = []) {
  return [...openingHours]
    .filter((entry) => entry?.day)
    .sort(
      (a, b) =>
        DAY_ORDER.indexOf(a.day.toLowerCase()) - DAY_ORDER.indexOf(b.day.toLowerCase())
    );
}

function SectionCard({ title, children }) {
  return (
    <section className="op-card">
      <h2 className="font-display text-2xl leading-tight text-ink-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function normalizePublicAssetUrl(url = '') {
  const value = String(url || '').trim();
  if (!value) return '';
  if (value.startsWith('data:') || value.startsWith('blob:')) return value;
  const idx = value.indexOf('/uploads/');
  if (idx !== -1) return value.slice(idx);
  return value;
}

export function PublicProfilePage({ business, profile, autoOpenReview = false }) {
  if (profile?.customDesign?.isCustom && profile?.customDesign?.htmlTemplate) {
    return <CustomThemeFrame business={business} profile={profile} autoOpenReview={autoOpenReview} />;
  }

  const sections = sectionsOf(profile);
  const coverImage = normalizePublicAssetUrl(profile?.branding?.coverImageUrl || '');
  const logo = normalizePublicAssetUrl(profile?.branding?.logoUrl || business.logoUrl || '');
  const accent = profile?.branding?.accentColor || '#12161f';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const hours = orderedHours(business.openingHours);
  const address = business.address || {};
  const addressLine = address.fullAddress || [address.street, address.city, address.state].filter(Boolean).join(', ');

  const menuItems = sections.productsMenu.enabled ? sections.productsMenu.items || [] : [];
  const serviceItems = sections.services.enabled ? sections.services.items || [] : [];
  const galleryImages = sections.gallery.enabled ? sections.gallery.images || [] : [];
  const aboutHighlights = sections.about.highlights || [];

  return (
    <div className="min-h-screen bg-ink-50 pb-14">
      <header className="relative isolate overflow-hidden bg-ink-900 text-white">
        {coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/80 to-ink-900/30" />

        <div className="op-container relative max-w-3xl py-10 sm:py-14">
          <div className="flex items-center gap-4">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt={`${business.name} logo`}
                className="h-16 w-16 rounded-2xl border border-white/20 bg-white object-cover"
              />
            ) : (
              <span
                className="grid h-16 w-16 place-items-center rounded-2xl border border-white/20 text-2xl font-semibold"
                style={{ backgroundColor: accent }}
              >
                {business.name?.slice(0, 1)?.toUpperCase() || 'B'}
              </span>
            )}

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
                {categoryLabel(business.category)}
              </p>
              <h1 className="mt-1 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                {sections.hero.title || business.name}
              </h1>
            </div>
          </div>

          {(sections.hero.subtitle || business.tagline) && (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75">
              {sections.hero.subtitle || business.tagline}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#reviews"
              className="op-btn bg-white px-5 py-3 text-sm font-semibold text-ink-900 hover:bg-white/90"
            >
              <Star className="h-4 w-4" /> {sections.hero.ctaText || 'Share Your Experience'}
            </a>
            {business.googlePlaces?.rating ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{Number(business.googlePlaces.rating).toFixed(1)}</span>
                {business.googlePlaces.userRatingCount > 0 && (
                  <span className="text-white/75">
                    ({Number(business.googlePlaces.userRatingCount).toLocaleString()} Google reviews)
                  </span>
                )}
              </span>
            ) : (
              business.googleReviewUrl && (
                <span className="text-[11px] font-medium uppercase tracking-wider text-white/50">
                  Reviews open on Google
                </span>
              )
            )}
          </div>
        </div>
      </header>

      <main className="op-container -mt-7 max-w-3xl space-y-4">
        {sections.quickActions.enabled && (
          <div className="rounded-2xl border border-ink-100 bg-white p-3 shadow-card">
            <QuickActions business={business} config={sections.quickActions} />
          </div>
        )}

        {sections.reviewAssistant.enabled && (
          <section id="reviews" className="op-card scroll-mt-6 border-brand-100 bg-gradient-to-br from-brand-50 to-white">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-600">
              <Star className="h-3.5 w-3.5" /> Review assistant
            </p>
            <h2 className="mt-1.5 font-display text-2xl leading-tight text-ink-900">
              {sections.reviewAssistant.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">{sections.reviewAssistant.subtitle}</p>
            <div className="mt-4">
              <ReviewAssistantModal
                business={business}
                config={sections.reviewAssistant}
                autoOpen={autoOpenReview}
              />
            </div>
          </section>
        )}

        {Array.isArray(business.googlePlaces?.reviews) && business.googlePlaces.reviews.length > 0 && (
          <SectionCard title="Verified Google Reviews">
            {business.googlePlaces?.rating && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-ink-900">
                  <span className="text-base text-amber-500">★★★★★</span>
                  <span>{Number(business.googlePlaces.rating).toFixed(1)} / 5.0 Average Rating</span>
                </div>
                <span className="font-medium text-ink-600">
                  {Number(business.googlePlaces.userRatingCount || 0).toLocaleString()} total Google reviews
                </span>
              </div>
            )}
            <ul className="space-y-3">
              {business.googlePlaces.reviews.slice(0, 5).map((rev, idx) => (
                <li key={`${rev.authorName}-${idx}`} className="rounded-xl border border-ink-100 bg-ink-50/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-900">{rev.authorName || 'Google Customer'}</span>
                    <span className="text-[11px] text-amber-500">
                      {'★'.repeat(Math.max(1, Math.min(5, Number(rev.rating) || 5)))}
                    </span>
                  </div>
                  {rev.text && (
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-600">&ldquo;{rev.text}&rdquo;</p>
                  )}
                  {rev.relativeTime && (
                    <p className="mt-1 text-[10px] font-medium text-ink-400">{rev.relativeTime} · Verified on Google</p>
                  )}
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        {sections.about.enabled &&
          (sections.about.content || business.description || aboutHighlights.length > 0) && (
            <SectionCard title={sections.about.title}>
              {(sections.about.content || business.description) && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600">
                  {sections.about.content || business.description}
                </p>
              )}
              {aboutHighlights.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {aboutHighlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="rounded-full bg-ink-50 px-3 py-1 text-xs font-medium text-ink-600 ring-1 ring-inset ring-ink-100"
                    >
                      {highlight}
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          )}

        {menuItems.length > 0 && (
          <SectionCard title={sections.productsMenu.title}>
            <ul className="divide-y divide-ink-100">
              {menuItems.map((item, index) => (
                <li key={`${item.name}-${index}`} className="flex gap-4 py-3 first:pt-0 last:pb-0">
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-semibold text-ink-900">{item.name}</p>
                      {item.price && (
                        <span className="text-sm font-semibold text-ink-600">{item.price}</span>
                      )}
                    </div>
                    {item.description && (
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{item.description}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        {serviceItems.length > 0 && (
          <SectionCard title={sections.services.title}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {serviceItems.map((item, index) => (
                <li key={`${item.name}-${index}`} className="rounded-xl border border-ink-100 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-900">{item.name}</p>
                    {item.price && <span className="text-xs font-semibold text-ink-500">{item.price}</span>}
                  </div>
                  {item.description && (
                    <p className="mt-1 text-xs leading-relaxed text-ink-500">{item.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        {galleryImages.length > 0 && (
          <SectionCard title={sections.gallery.title}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {galleryImages.map((image, index) => (
                <figure key={`${image.url}-${index}`} className="overflow-hidden rounded-xl bg-ink-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.caption || `${business.name} photo ${index + 1}`}
                    className="aspect-square h-full w-full object-cover"
                    loading="lazy"
                  />
                </figure>
              ))}
            </div>
          </SectionCard>
        )}

        {sections.locationHours.enabled && (addressLine || hours.length > 0 || business.email) && (
          <SectionCard title={sections.locationHours.title}>
            <div className="space-y-4">
              {addressLine && (
                <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" />
                  {addressLine}
                </p>
              )}

              {business.email && (
                <a
                  href={`mailto:${business.email}`}
                  className="flex items-center gap-2.5 text-sm text-ink-600 hover:text-ink-900"
                >
                  <Mail className="h-4 w-4 shrink-0 text-ink-400" />
                  {business.email}
                </a>
              )}

              {hours.length > 0 && (
                <div>
                  <p className="flex items-center gap-2.5 text-sm font-semibold text-ink-800">
                    <Clock className="h-4 w-4 text-ink-400" /> Opening hours
                  </p>
                  <ul className="mt-2 divide-y divide-ink-100 text-sm">
                    {hours.map((entry) => {
                      const isToday = entry.day.toLowerCase() === today;
                      return (
                        <li
                          key={entry.day}
                          className={`flex items-center justify-between py-1.5 ${
                            isToday ? 'font-semibold text-ink-900' : 'text-ink-600'
                          }`}
                        >
                          <span className="capitalize">{entry.day}</span>
                          <span>{entry.isClosed ? 'Closed' : `${entry.open} - ${entry.close}`}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </SectionCard>
        )}

      </main>

      <footer className="op-container max-w-3xl pt-8 text-center">
        <a
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-200/80 bg-white px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-ink-500 shadow-2xs transition hover:text-ink-900"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-transparent.png" alt="OutPresence" className="h-4 w-4 object-contain" />
          <span className="uppercase">Powered by OutPresence</span>
        </a>
      </footer>
    </div>
  );
}

export default PublicProfilePage;
