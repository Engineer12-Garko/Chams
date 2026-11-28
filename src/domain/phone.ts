import { AppError } from './errors';
import { sanitizeText } from './sanitize';

/** Nigerian mobile numbers, stored as E.164 (`+234` and 10 digits). */
const LOCAL = /^(\+234|234|0)(\d{10})$/;

/**
 * Reserved fictional number for seeded demo farms. It must stay obviously fake
 * so Call / WhatsApp never dial a real person from catalogue seed data.
 */
export const DEMO_SEED_PHONE = '+2348000000000';

/** Seed profiles must not open live tel / WhatsApp targets. */
export function allowsOutboundContact(source: 'seed' | 'demo'): boolean {
  return source === 'demo';
}

export function normalizePhone(input: string): string | null {
  const compact = sanitizeText(input, 20).replace(/[\s-]/g, '');
  const match = LOCAL.exec(compact);
  if (!match) return null;
  const national = match[2];
  if (!national) return null;
  return `+234${national}`;
}

/** Display form used on the verify screen: `+234 800 000 0000`. */
export function formatPhone(e164: string): string {
  const national = e164.replace(/\D/g, '').replace(/^234/, '');
  const a = national.slice(0, 3);
  const b = national.slice(3, 6);
  const c = national.slice(6, 10);
  return ['+234', a, b, c].filter((part) => part.length > 0).join(' ');
}

/**
 * WhatsApp and telephone links are built only from digits we already stored.
 * Callers must not pass a raw URL.
 */
export function contactLinks(phone: string, message: string): { whatsapp: string; tel: string } {
  const digits = phone.replace(/\D/g, '');
  // Only a stored Nigerian number may become an outbound link. Anything else
  // would let a crafted profile open an arbitrary wa.me path.
  if (!/^234\d{10}$/.test(digits)) {
    throw new AppError('That phone number cannot be used for contact.');
  }
  const text = encodeURIComponent(sanitizeText(message, 300));
  return {
    whatsapp: `https://wa.me/${digits}?text=${text}`,
    tel: `tel:+${digits}`,
  };
}
