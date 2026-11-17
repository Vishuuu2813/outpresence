'use client';

import { Globe, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ANALYTICS_EVENTS } from '@/constants/index.js';
import { trackEvent } from '@/lib/client/analytics.js';

function normalizeUrl(url) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function buildActions(business, config) {
  const address = business.address || {};
  const socials = business.socialLinks || {};
  const coords = business.locationCoords || {};
  const mapQuery = address.fullAddress || [address.street, address.city].filter(Boolean).join(', ');

  const actions = [
    {
      key: 'call',
      enabled: config.showCall !== false && Boolean(business.phone),
      label: 'Call',
      icon: Phone,
      event: ANALYTICS_EVENTS.PHONE_CLICK,
      href: `tel:${business.phone.replace(/\s+/g, '')}`,
    },
    {
      key: 'whatsapp',
      enabled: config.showWhatsapp !== false && Boolean(business.whatsapp),
      label: 'WhatsApp',
      icon: MessageCircle,
      event: ANALYTICS_EVENTS.WHATSAPP_CLICK,
      href: `https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hello ${business.name}, I found you on OutPresence.`
      )}`,
      external: true,
    },
    {
      key: 'directions',
      enabled: config.showDirections !== false && Boolean(coords.googleMapsUrl || mapQuery),
      label: 'Directions',
      icon: MapPin,
      event: ANALYTICS_EVENTS.DIRECTIONS_CLICK,
      href:
        coords.googleMapsUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery || business.name)}`,
      external: true,
    },
    {
      key: 'instagram',
      enabled: config.showInstagram !== false && Boolean(socials.instagram),
      label: 'Instagram',
      icon: Instagram,
      event: ANALYTICS_EVENTS.INSTAGRAM_CLICK,
      href: normalizeUrl(socials.instagram),
      external: true,
    },
    {
      key: 'website',
      enabled: config.showWebsite !== false && Boolean(business.website),
      label: 'Website',
      icon: Globe,
      event: ANALYTICS_EVENTS.WEBSITE_CLICK,
      href: normalizeUrl(business.website),
      external: true,
    },
  ];

  return actions.filter((action) => action.enabled);
}

export function QuickActions({ business, config = {} }) {
  const actions = buildActions(business, config);
  if (!actions.length) return null;

  return (
    <nav className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Quick actions">
      {actions.map((action) => (
        <a
          key={action.key}
          href={action.href}
          target={action.external ? '_blank' : undefined}
          rel={action.external ? 'noopener noreferrer' : undefined}
          onClick={() => trackEvent(business._id, action.event)}
          className="flex flex-col items-center gap-1.5 rounded-xl border border-ink-100 bg-white px-2 py-3 text-center transition hover:border-ink-200 hover:bg-ink-50"
        >
          <action.icon className="h-4 w-4 text-ink-700" />
          <span className="text-[11px] font-semibold text-ink-700">{action.label}</span>
        </a>
      ))}
    </nav>
  );
}

export default QuickActions;
