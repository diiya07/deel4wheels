export const LOCALES = ['en', 'hi', 'gu'] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = 'en';

export type LocalizedText = {
  en: string;
  hi: string;
  gu: string;
};

export const ALLOWED_VEHICLE_CATEGORIES = [
  'HATCHBACK',
  'SEDAN',
  'COMPACT_SUV',
  'MID_SIZE_SUV',
  'MPV',
  'EV',
] as const;

export type VehicleCategoryType = (typeof ALLOWED_VEHICLE_CATEGORIES)[number];

export const GROUP_STATUSES = ['DRAFT', 'ACTIVE', 'COMING_SOON', 'CLOSED'] as const;
export type GroupStatusType = (typeof GROUP_STATUSES)[number];

export const ENQUIRY_STATUSES = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'JOINED_GROUP',
  'HANDED_OVER_TO_DEALER',
  'CONVERTED',
  'CLOSED',
  'INVALID',
] as const;
export type EnquiryStatusType = (typeof ENQUIRY_STATUSES)[number];

export const CONTACT_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM'] as const;
export type ContactStatusType = (typeof CONTACT_STATUSES)[number];

export const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'STAFF'] as const;
export type AdminRoleType = (typeof ADMIN_ROLES)[number];

export const FUEL_OPTIONS = ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'] as const;
export const TRANSMISSION_OPTIONS = ['Manual', 'AMT', 'Automatic (AT/CVT/DCT)', 'Single-Speed EV'] as const;
export const BUDGET_RANGES = [
  '₹5L – ₹8L',
  '₹8L – ₹12L',
  '₹12L – ₹18L',
  '₹18L – ₹25L',
  '₹25L – ₹35L',
] as const;

export const PURCHASE_TIMELINES = [
  'Within 30 days',
  '1 – 3 months',
  '3 – 6 months',
  'Exploring options',
] as const;

export const CITIES = [
  'Ahmedabad',
  'Surat',
  'Vadodara',
  'Rajkot',
  'Gandhinagar',
  'Mumbai',
  'Pune',
  'Jaipur',
  'Other City',
] as const;

export interface OfficeSettings {
  officeName: LocalizedText;
  address: LocalizedText;
  city: string;
  state: string;
  phone: string;
  whatsapp: string;
  email: string;
  timings: LocalizedText;
  mapEmbedUrl: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
  };
}

export interface HeroSettings {
  headline: LocalizedText;
  subheading: LocalizedText;
  primaryCta: LocalizedText;
  secondaryCta: LocalizedText;
  disclaimerLine: LocalizedText;
  badgeText: LocalizedText;
}

export interface BannerSettings {
  enabled: boolean;
  text: LocalizedText;
  linkHref: string;
  linkLabel: LocalizedText;
}

export interface SeoSettings {
  siteTitle: LocalizedText;
  siteDescription: LocalizedText;
  keywords: LocalizedText;
  ogImage: string;
}

export interface PolicySettings {
  privacyPolicy: LocalizedText;
  termsOfUse: LocalizedText;
  lastUpdated: string;
}

export interface HomeSectionSettings {
  whyTitle: LocalizedText;
  whySubtitle: LocalizedText;
  trustTitle: LocalizedText;
  trustSubtitle: LocalizedText;
  finalCtaTitle: LocalizedText;
  finalCtaSubtitle: LocalizedText;
  showTestimonials: boolean;
  showAnimatedCounters: boolean;
}

export interface AllSiteSettings {
  office: OfficeSettings;
  hero: HeroSettings;
  banners: BannerSettings;
  seo: SeoSettings;
  policies: PolicySettings;
  home_sections: HomeSectionSettings;
}

export function pickLocalized(
  value: unknown,
  locale: AppLocale,
  fallbackKey?: string
): string {
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const val = obj[locale];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val;
    }
    if (process.env.NODE_ENV !== 'production') {
      return `[MISSING:${locale}] ${fallbackKey ?? (typeof obj.en === 'string' ? obj.en : '')}`;
    }
  }
  return fallbackKey ?? '';
}
