import { describe, expect, it } from 'vitest';

import { assertFileAllowed } from './files';
import {
  DEMO_SEED_PHONE,
  allowsOutboundContact,
  contactLinks,
  formatPhone,
  normalizePhone,
} from './phone';
import { digestPassword } from './password';
import { buyerDetailsSchema, farmerDetailsSchema, phoneField, signUpSchema } from './schemas';
import { sanitizeText } from './sanitize';
import { canTransition } from './verification';

const farmer = {
  fullName: 'Amina Yusuf',
  phone: '+234 803 111 2233',
  email: 'amina@yusuf.farm',
  farmName: 'Yusuf Family Farm',
  location: 'Ungwan Rimi, Kaduna',
  about: 'Tomatoes and pepper in Kaduna.',
  produce: ['Tomatoes'],
  note: '',
};

describe('phone and text', () => {
  it('accepts a Nigerian number and formats it', () => {
    expect(normalizePhone('08031112233')).toBe('+2348031112233');
    expect(formatPhone('+2348031112233')).toBe('+234 803 111 2233');
    expect(phoneField.safeParse('12345').success).toBe(false);
  });

  it('builds contact links from digits only', () => {
    const links = contactLinks('+234 803 111 2233', 'Hello');
    expect(links.whatsapp.startsWith('https://wa.me/2348031112233')).toBe(true);
    expect(links.tel).toBe('tel:+2348031112233');
  });

  it('reserves a fictional demo number and blocks outbound contact for seed farms', () => {
    expect(DEMO_SEED_PHONE).toBe('+2348000000000');
    expect(allowsOutboundContact('seed')).toBe(false);
    expect(allowsOutboundContact('demo')).toBe(true);
  });

  it('strips control characters', () => {
    expect(sanitizeText('Amina\u0000 Yusuf', 80)).toBe('Amina Yusuf');
  });
});

describe('forms', () => {
  it('rejects a short password and a long about text', () => {
    const signUp = signUpSchema.safeParse({
      role: 'farmer',
      phone: '+2348000000000',
      password: 'short',
      confirm: 'short',
      acceptedTerms: true,
    });
    expect(signUp.success).toBe(false);
    const about = farmerDetailsSchema.safeParse({ ...farmer, about: 'a'.repeat(301) });
    expect(about.success).toBe(false);
  });

  it('requires produce, a farm address, and matching passwords', () => {
    expect(farmerDetailsSchema.safeParse({ ...farmer, produce: [] }).success).toBe(false);
    expect(farmerDetailsSchema.safeParse({ ...farmer, location: '  ' }).success).toBe(false);
    const mismatch = signUpSchema.safeParse({
      role: 'buyer',
      phone: '+2348000000000',
      password: 'long-enough',
      confirm: 'different1',
      acceptedTerms: true,
    });
    expect(mismatch.success).toBe(false);
  });

  it('accepts a buyer who picks a type and a product', () => {
    const result = buyerDetailsSchema.safeParse({
      fullName: 'Chidi Okafor',
      phone: '08030000000',
      idNumber: '12345678901',
      homeAddress: '12 Market Road, Enugu',
      shopAddress: '',
      buyerType: 'retail',
      products: ['Rice'],
    });
    expect(result.success).toBe(true);
  });
});

describe('files and verification', () => {
  it('rejects a gif and a file over 5 MB', () => {
    const gif = new File(['gif'], 'x.gif', { type: 'image/gif' });
    expect(() => assertFileAllowed(gif, 'document')).toThrow(/PDF/);
    const huge = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'id.pdf', {
      type: 'application/pdf',
    });
    expect(() => assertFileAllowed(huge, 'document')).toThrow(/5 MB/);
    const pdf = new File(['%PDF'], 'id.pdf', { type: 'application/pdf' });
    expect(() => assertFileAllowed(pdf, 'document')).not.toThrow();
  });

  it('refuses to skip review', () => {
    expect(canTransition('details', 'verified')).toBe(false);
    expect(canTransition('in_review', 'verified')).toBe(true);
    expect(canTransition('in_review', 'rejected')).toBe(true);
    expect(canTransition('rejected', 'in_review')).toBe(true);
  });
});

describe('password digest', () => {
  it('does not store the raw password', async () => {
    const digest = await digestPassword('long-enough', 'salt');
    expect(digest).not.toContain('long-enough');
    expect(digest).toHaveLength(64);
  });
});
