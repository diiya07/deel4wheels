import { z } from 'zod';
import {
  ADMIN_ROLES,
  ALLOWED_VEHICLE_CATEGORIES,
  CONTACT_STATUSES,
  ENQUIRY_STATUSES,
  GROUP_STATUSES,
} from './types';

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

const indianMobileSchema = z
  .string()
  .trim()
  .transform((v) => normalizeIndianMobile(v))
  .refine((v) => /^[6-9]\d{9}$/.test(v), {
    message: 'Enter a valid 10-digit Indian mobile number',
  });

const localizedTextSchema = z.object({
  en: z.string().trim().min(1, 'English text is required'),
  hi: z.string().trim().min(1, 'Hindi text is required'),
  gu: z.string().trim().min(1, 'Gujarati text is required'),
});

// Disallowed luxury brands check (business rule: no luxury cars)
const DISALLOWED_LUXURY_BRANDS = [
  'bmw',
  'mercedes',
  'mercedes-benz',
  'audi',
  'jaguar',
  'land rover',
  'range rover',
  'porsche',
  'lexus',
  'volvo',
  'mini',
  'maserati',
  'ferrari',
  'lamborghini',
  'bentley',
  'rolls-royce',
  'rolls royce',
  'aston martin',
];

export function containsDisallowedLuxuryBrand(text: string): boolean {
  const lower = text.toLowerCase();
  return DISALLOWED_LUXURY_BRANDS.some((b) => lower.includes(b));
}

export const joinEnquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: indianMobileSchema,
  email: z.string().trim().email().max(160),
  city: z.string().trim().min(2).max(80),
  preferredBrand: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .refine((v) => !containsDisallowedLuxuryBrand(v), {
      message: 'Deal4Wheels facilitates non-luxury passenger four-wheelers only.',
    }),
  preferredModelOrCategory: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .refine((v) => !containsDisallowedLuxuryBrand(v), {
      message: 'Deal4Wheels facilitates non-luxury passenger four-wheelers only.',
    }),
  budgetRange: z.string().trim().min(2).max(60),
  purchaseTimeline: z.string().trim().min(2).max(60),
  fuelPreference: z.string().trim().max(40).optional().or(z.literal('')),
  transmissionPreference: z.string().trim().max(50).optional().or(z.literal('')),
  hasExchange: z.boolean().default(false),
  exchangeDetails: z.string().trim().max(240).optional().or(z.literal('')),
  financeRequired: z.boolean().default(false),
  isCorporateOrGroupPurchase: z.boolean().default(false),
  preferredContactMethod: z.string().trim().max(40).optional().or(z.literal('')),
  bestTimeToContact: z.string().trim().max(60).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  carGroupId: z.string().trim().optional().or(z.literal('')),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Consent confirmation is required' }),
  }),
  sourceLocale: z.enum(['en', 'hi', 'gu']).default('en'),
  website: z.string().max(0, 'Bot detected').optional().default(''),
});

export const groupInterestSchema = z.object({
  carGroupId: z.string().trim().min(1),
  fullName: z.string().trim().min(2).max(120),
  mobile: indianMobileSchema,
  email: z.string().trim().email().max(160),
  city: z.string().trim().min(2).max(80),
  preferredVariant: z.string().trim().max(100).optional().or(z.literal('')),
  budgetRange: z.string().trim().max(60).optional().or(z.literal('')),
  purchaseTimeline: z.string().trim().min(2).max(60),
  fuelPreference: z.string().trim().max(40).optional().or(z.literal('')),
  transmissionPreference: z.string().trim().max(50).optional().or(z.literal('')),
  hasExchange: z.boolean().default(false),
  exchangeDetails: z.string().trim().max(240).optional().or(z.literal('')),
  financeRequired: z.boolean().default(false),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Consent confirmation is required' }),
  }),
  sourceLocale: z.enum(['en', 'hi', 'gu']).default('en'),
  website: z.string().max(0, 'Bot detected').optional().default(''),
});

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: indianMobileSchema,
  email: z.string().trim().email().max(160),
  city: z.string().trim().max(80).optional().or(z.literal('')),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(2000),
  sourceLocale: z.enum(['en', 'hi', 'gu']).default('en'),
  website: z.string().max(0, 'Bot detected').optional().default(''),
});

export const carGroupInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  brand: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .refine((v) => !containsDisallowedLuxuryBrand(v), {
      message: 'Luxury brands are not allowed per Deal4Wheels business rules',
    }),
  modelName: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .refine((v) => !containsDisallowedLuxuryBrand(v), {
      message: 'Luxury models are not allowed per Deal4Wheels business rules',
    }),
  category: z.enum(ALLOWED_VEHICLE_CATEGORIES),
  fuelTypes: z.array(z.string().trim().min(1)).min(1),
  transmissions: z.array(z.string().trim().min(1)).min(1),
  priceRangeMin: z.coerce.number().int().min(100000).max(10000000),
  priceRangeMax: z.coerce.number().int().min(100000).max(15000000),
  priceRangeLabel: z.string().trim().min(3).max(60),
  city: z.string().trim().min(2).max(80),
  status: z.enum(GROUP_STATUSES),
  isFeatured: z.boolean().default(false),
  isSample: z.boolean().default(false),
  showInterestCount: z.boolean().default(false),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  title: localizedTextSchema,
  shortSummary: localizedTextSchema,
  description: localizedTextSchema,
  whoShouldJoin: localizedTextSchema,
  benefits: localizedTextSchema,
  statusNote: localizedTextSchema.optional().nullable(),
});

export const adminCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  mobile: indianMobileSchema,
  role: z.enum(ADMIN_ROLES),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const adminUpdateSchema = z.object({
  role: z.enum(ADMIN_ROLES).optional(),
  isActive: z.boolean().optional(),
  notes: z.string().trim().max(500).optional().nullable(),
  resetPassword: z.boolean().optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(10, 'New password must be at least 10 characters')
      .max(128)
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[a-z]/, 'Password must include a lowercase letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
});

export const contactUpdateSchema = z.object({
  status: z.enum(CONTACT_STATUSES),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
});

export const faqInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  category: z.string().trim().min(2).max(40).default('general'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
  showOnHome: z.boolean().default(false),
  question: localizedTextSchema,
  answer: localizedTextSchema,
});

export const testimonialInputSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(80),
  vehicleInfo: z.string().trim().min(2).max(120),
  quote: localizedTextSchema,
  isSample: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});
