// FuseRank - Shared Constants

export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  BUSINESS_OWNER: 'business_owner',
};

export const SUBSCRIPTION_STATUS = {
  TRIALING: 'trialing',
  ACTIVE: 'active',
  PAST_DUE: 'past_due',
  PAUSED: 'paused',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
};

export const ANALYTICS_EVENTS = {
  PROFILE_VIEW: 'profile_view',
  QR_VISIT: 'qr_visit',
  WHATSAPP_CLICK: 'whatsapp_click',
  PHONE_CLICK: 'phone_click',
  INSTAGRAM_CLICK: 'instagram_click',
  WEBSITE_CLICK: 'website_click',
  DIRECTIONS_CLICK: 'directions_click',
  REVIEW_ASSISTANT_OPEN: 'review_assistant_open',
  REVIEW_FEEDBACK_SUBMITTED: 'review_feedback_submitted',
  REVIEW_DRAFT_GENERATED: 'review_draft_generated',
  GOOGLE_REVIEW_LINK_CLICK: 'google_review_link_click',
};

export const PRODUCT_TYPES = {
  QR_STICKER: 'qr_sticker',
  PVC_CARD: 'pvc_card',
  ACRYLIC_STAND: 'acrylic_stand',
  CUSTOM_BOARD: 'custom_board',
};

export const BUSINESS_CATEGORIES = [
  { id: 'restaurant', label: 'Restaurant & Café' },
  { id: 'salon', label: 'Salon & Spa' },
  { id: 'gym', label: 'Gym & Fitness' },
  { id: 'retail', label: 'Boutique & Retail' },
  { id: 'healthcare', label: 'Clinic & Healthcare' },
  { id: 'real_estate', label: 'Real Estate' },
  { id: 'professional_services', label: 'Professional Services' },
  { id: 'other', label: 'Other' },
];

export const PROFILE_THEMES = {
  EDITORIAL_CLEAN: 'editorial_clean',
  WARM_MODERN: 'warm_modern',
  NOIR_LUXE: 'noir_luxe',
  ORGANIC_EARTH: 'organic_earth',
};
