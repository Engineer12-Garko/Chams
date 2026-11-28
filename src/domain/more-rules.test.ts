import { describe, expect, it } from 'vitest';

import { contactLinks, formatPhone, normalizePhone } from './phone';
import { formatDuration } from './time';
import { buyerTypeLabel, initials, toggleItem } from './produce';
import {
  codeSchema,
  farmerDetailsSchema,
  fieldErrors,
  isBuyerType,
  isDocumentSlot,
  isRole,
  isVerificationStatus,
  passwordField,
  signUpSchema,
  snapshotSchema,
} from './schemas';
import { sanitizeMultiline, sanitizeText } from './sanitize';
import { statusLabel, transition } from './verification';

describe('text, phone, and labels', () => {
  it('keeps newlines in a note and caps the length', () => {
    expect(sanitizeMultiline('Line one\nLine\u0007 two', 20)).toBe('Line one\nLine two');
    expect(sanitizeText('  Amina   Yusuf  ', 8)).toBe('Amina Yu');
  });

  it('accepts 234 and a local 0, and refuses a contact link that is not Nigerian', () => {
    expect(normalizePhone('2348031112233')).toBe('+2348031112233');
    expect(formatPhone('803')).toBe('+234 803');
    expect(contactLinks('+2348031112233', 'Hello\u0000 there').whatsapp).toContain('Hello%20there');
    expect(() => contactLinks('0800', 'Hello')).toThrow(/cannot be used/);
    expect(normalizePhone('not-a-phone')).toBeNull();
    expect(formatDuration(8)).toBe('0:08');
    expect(formatDuration(60)).toBe('1:00');
  });

  it('labels every buyer type and builds initials', () => {
    expect(buyerTypeLabel('retail')).toBe('Retail shop');
    expect(buyerTypeLabel('household')).toBe('Household');
    expect(initials('amina')).toBe('A');
    expect(initials('   ')).toBe('F');
    expect(toggleItem(['Yam'], 'Yam')).toEqual([]);
    expect(toggleItem(['Yam'], 'Fish')).toEqual(['Yam', 'Fish']);
  });

  it('names every verification state and refuses a jump to verified', () => {
    expect(statusLabel('details')).toBe('Details needed');
    expect(statusLabel('documents')).toBe('Documents needed');
    expect(statusLabel('in_review')).toBe('Review in progress');
    expect(statusLabel('verified')).toBe('Verified farmer');
    expect(statusLabel('rejected')).toBe('Needs attention');
    expect(transition('documents', 'details')).toBe('details');
    expect(() => transition('verified', 'rejected')).toThrow(/not available/);
  });
});

describe('schema guards', () => {
  it('rejects terms that were not accepted, a huge password, and a bad code', () => {
    const signUp = signUpSchema.safeParse({
      role: 'buyer',
      phone: '+2348000000000',
      password: 'long-enough',
      confirm: 'long-enough',
      acceptedTerms: false,
    });
    expect(signUp.success).toBe(false);
    expect(passwordField.safeParse('x'.repeat(73)).success).toBe(false);
    expect(codeSchema.safeParse('12ab56').success).toBe(false);
    const empty = farmerDetailsSchema.safeParse({
      fullName: '   ',
      phone: '+2348000000000',
      email: 'not-an-email',
      farmName: 'Farm',
      location: '   ',
      about: '   ',
      produce: ['Tomatoes'],
      note: '',
    });
    expect(empty.success).toBe(false);
    if (!empty.success) {
      const errors = fieldErrors(empty.error);
      expect(errors.fullName).toBeTruthy();
      expect(errors.email).toBeTruthy();
      expect(errors.location).toBeTruthy();
    }
  });

  it('recognises the closed unions and drops a snapshot with the wrong shape', () => {
    expect(isRole('farmer')).toBe(true);
    expect(isRole('admin')).toBe(false);
    expect(isBuyerType('processor')).toBe(true);
    expect(isBuyerType('school')).toBe(false);
    expect(isDocumentSlot('land')).toBe(true);
    expect(isDocumentSlot('selfie')).toBe(false);
    expect(isVerificationStatus('in_review')).toBe(true);
    expect(isVerificationStatus('live')).toBe(false);
    expect(snapshotSchema.safeParse({ accounts: [] }).success).toBe(false);
  });

  it('strips non-image preview URLs when reading media from storage', () => {
    const parsed = snapshotSchema.safeParse({
      accounts: [],
      farmers: [
        {
          accountId: 'a1',
          fullName: 'Amina',
          phone: '+2348000000000',
          email: 'a@b.c',
          farmName: 'Farm',
          about: 'About',
          produce: ['Tomatoes'],
          note: '',
          status: 'documents',
          rejectionReason: '',
          documents: [],
          photos: [
            {
              fileName: 'field.jpg',
              mediaType: 'image/jpeg',
              byteSize: 12,
              previewUrl: 'javascript:alert(1)',
            },
          ],
          location: 'Nigeria',
        },
      ],
      buyers: [],
      session: null,
      pending: null,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.farmers[0]?.photos[0]?.previewUrl).toBeUndefined();
    }
  });
});
