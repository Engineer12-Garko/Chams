import { AppError } from '../domain/errors';
import { buyerDetailsSchema, type BuyerDetailsInput } from '../domain/schemas';
import type { AppSnapshot, BuyerProfile } from '../domain/types';
import { requireRole } from './auth-service';

export function saveBuyerDetails(snapshot: AppSnapshot, input: BuyerDetailsInput): AppSnapshot {
  const account = requireRole(snapshot, 'buyer');
  const parsed = buyerDetailsSchema.parse(input);
  const profile: BuyerProfile = {
    accountId: account.id,
    fullName: parsed.fullName,
    phone: parsed.phone,
    idNumber: parsed.idNumber,
    homeAddress: parsed.homeAddress,
    shopAddress: parsed.shopAddress,
    buyerType: parsed.buyerType,
    products: parsed.products,
  };
  const others = snapshot.buyers.filter((item) => item.accountId !== account.id);
  return { ...snapshot, buyers: [...others, profile] };
}

export function currentBuyer(snapshot: AppSnapshot): BuyerProfile | null {
  if (snapshot.session?.role !== 'buyer') return null;
  return snapshot.buyers.find((item) => item.accountId === snapshot.session?.accountId) ?? null;
}

export function assertBuyer(snapshot: AppSnapshot): BuyerProfile {
  const buyer = currentBuyer(snapshot);
  if (!buyer) throw new AppError('Finish your buyer profile first.');
  return buyer;
}
