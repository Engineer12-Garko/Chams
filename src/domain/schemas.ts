import { z } from 'zod';

import { normalizePhone } from './phone';
import { sanitizeMultiline, sanitizeText } from './sanitize';
import {
  BUYER_TYPES,
  DOCUMENT_SLOT_IDS,
  ROLES,
  VERIFICATION_STATUSES,
  type BuyerType,
  type DocumentSlot,
  type Role,
  type VerificationStatus,
} from './types';

const trimmed = (max: number, error: string) =>
  z
    .string()
    .transform((value) => sanitizeText(value, max))
    .refine((value) => value.length > 0, { error });

export const phoneField = z.string().transform((value, ctx) => {
  const phone = normalizePhone(value);
  if (!phone) {
    ctx.addIssue({
      code: 'custom',
      message: 'Enter a phone number starting with +234.',
    });
    return z.NEVER;
  }
  return phone;
});

export const passwordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Use at most 72 characters.');

export const signUpSchema = z
  .object({
    role: z.enum(ROLES),
    phone: phoneField,
    password: passwordField,
    confirm: z.string(),
    acceptedTerms: z.literal(true, {
      error: 'Agree to the Terms and Privacy Policy to continue.',
    }),
  })
  .refine((value) => value.password === value.confirm, {
    error: 'Those passwords do not match.',
    path: ['confirm'],
  });

export const loginSchema = z.object({
  phone: phoneField,
  password: passwordField,
});

export const codeSchema = z.string().regex(/^\d{6}$/, 'Enter the 6 digit code.');

export const farmerDetailsSchema = z.object({
  fullName: trimmed(80, 'Enter your full name.'),
  phone: phoneField,
  email: z
    .email({ error: 'Enter an email address like name@email.com.' })
    .max(120)
    .transform((value) => value.trim().toLowerCase()),
  farmName: trimmed(80, 'Enter your farm name.'),
  location: trimmed(160, 'Enter your farm address.'),
  about: z
    .string()
    .refine((value) => sanitizeMultiline(value, 4000).length > 0, {
      error: 'Tell buyers about your farm.',
    })
    .refine((value) => sanitizeMultiline(value, 4000).length <= 300, {
      error: 'Keep it under 300 characters.',
    })
    .transform((value) => sanitizeMultiline(value, 300)),
  produce: z.array(z.string().min(2).max(30)).min(1, 'Choose at least one product.'),
  note: z.string().transform((value) => sanitizeMultiline(value, 280)),
});

export const buyerDetailsSchema = z.object({
  fullName: trimmed(80, 'Enter your full name.'),
  phone: phoneField,
  idNumber: z
    .string()
    .transform((value) => sanitizeText(value, 20).replace(/\s/g, ''))
    .refine((value) => /^[A-Za-z0-9-]{6,20}$/.test(value), {
      error: 'Enter your NIN, voter card, or passport number.',
    }),
  homeAddress: trimmed(160, 'Enter your home address.'),
  shopAddress: z.string().transform((value) => sanitizeText(value, 160)),
  buyerType: z.enum(BUYER_TYPES, { error: 'Choose what kind of buyer you are.' }),
  products: z.array(z.string().min(2).max(30)).min(1, 'Choose at least one product.'),
});

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    error: 'Those passwords do not match.',
    path: ['confirm'],
  });

const mediaSchema = z.object({
  fileName: z.string().max(120),
  mediaType: z.string().max(80),
  byteSize: z.number().int().nonnegative(),
  previewUrl: z
    .string()
    .max(600_000)
    .optional()
    .transform((value) => (value && value.startsWith('data:image/') ? value : undefined)),
  durationSeconds: z.number().positive().max(60).optional(),
});

const documentSchema = z.object({
  slot: z.enum(DOCUMENT_SLOT_IDS),
  fileName: z.string().max(120),
  mediaType: z.string().max(80),
  byteSize: z.number().int().nonnegative(),
});

const accountSchema = z.object({
  id: z.string().min(1),
  role: z.enum(ROLES),
  phone: z.string().min(1),
  salt: z.string().min(1),
  passwordDigest: z.string().min(1),
  createdAt: z.string().min(1),
});

const farmerSchema = z.object({
  accountId: z.string(),
  fullName: z.string(),
  phone: z.string(),
  email: z.string(),
  farmName: z.string(),
  about: z.string(),
  produce: z.array(z.string()),
  note: z.string(),
  status: z.enum(VERIFICATION_STATUSES),
  rejectionReason: z.string(),
  documents: z.array(documentSchema),
  photos: z.array(mediaSchema),
  video: mediaSchema.optional(),
  location: z.string(),
});

const buyerSchema = z.object({
  accountId: z.string(),
  fullName: z.string(),
  phone: z.string(),
  idNumber: z.string(),
  homeAddress: z.string(),
  shopAddress: z.string(),
  buyerType: z.enum(BUYER_TYPES),
  products: z.array(z.string()),
});

export const snapshotSchema = z.object({
  accounts: z.array(accountSchema),
  farmers: z.array(farmerSchema),
  buyers: z.array(buyerSchema),
  session: z
    .object({
      accountId: z.string(),
      role: z.enum(ROLES),
    })
    .nullable(),
  pending: z
    .object({
      intent: z.enum(['signup', 'reset']),
      role: z.enum(ROLES),
      phone: z.string(),
      salt: z.string(),
      passwordDigest: z.string(),
      confirmed: z.boolean(),
    })
    .nullable(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type FarmerDetailsInput = z.infer<typeof farmerDetailsSchema>;
export type BuyerDetailsInput = z.infer<typeof buyerDetailsSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    const name = typeof key === 'string' ? key : 'form';
    errors[name] ??= issue.message;
  }
  return errors;
}

export function isRole(value: unknown): value is Role {
  return value === 'farmer' || value === 'buyer';
}

export function isBuyerType(value: string): value is BuyerType {
  return (BUYER_TYPES as readonly string[]).includes(value);
}

export function isDocumentSlot(value: string): value is DocumentSlot {
  return (DOCUMENT_SLOT_IDS as readonly string[]).includes(value);
}

export function isVerificationStatus(value: string): value is VerificationStatus {
  return (VERIFICATION_STATUSES as readonly string[]).includes(value);
}
