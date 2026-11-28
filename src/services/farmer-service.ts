import { sanitizeText } from '../domain/sanitize';
import { DOCUMENT_SLOTS } from '../domain/produce';
import { AppError } from '../domain/errors';
import { farmerDetailsSchema, type FarmerDetailsInput } from '../domain/schemas';
import type { AppSnapshot, DocumentRecord, FarmerProfile, MediaRecord } from '../domain/types';
import { transition } from '../domain/verification';
import { requireRole } from './auth-service';

export type FarmerSubmission = {
  documents: DocumentRecord[];
  photos: MediaRecord[];
  video?: MediaRecord;
};

function upsert(snapshot: AppSnapshot, profile: FarmerProfile): AppSnapshot {
  const others = snapshot.farmers.filter((item) => item.accountId !== profile.accountId);
  return { ...snapshot, farmers: [...others, profile] };
}

/** Save the profile form and move a new farm into the documents step. */
export function saveFarmerDetails(snapshot: AppSnapshot, input: FarmerDetailsInput): AppSnapshot {
  const account = requireRole(snapshot, 'farmer');
  const parsed = farmerDetailsSchema.parse(input);
  const existing = snapshot.farmers.find((item) => item.accountId === account.id);
  if (existing && (existing.status === 'in_review' || existing.status === 'verified')) {
    throw new AppError('Your farm is already with the reviewer.');
  }
  const status = existing ? existing.status : 'details';
  const nextStatus = status === 'details' ? transition(status, 'documents') : status;
  const profile: FarmerProfile = {
    accountId: account.id,
    fullName: parsed.fullName,
    phone: parsed.phone,
    email: parsed.email,
    farmName: parsed.farmName,
    about: parsed.about,
    produce: parsed.produce,
    note: parsed.note,
    status: nextStatus,
    rejectionReason: existing?.rejectionReason ?? '',
    documents: existing?.documents ?? [],
    photos: existing?.photos ?? [],
    location: existing?.location ?? 'Nigeria',
  };
  if (existing?.video) profile.video = existing.video;
  return upsert(snapshot, profile);
}

export function submitFarmer(snapshot: AppSnapshot, submission: FarmerSubmission): AppSnapshot {
  const account = requireRole(snapshot, 'farmer');
  const existing = snapshot.farmers.find((item) => item.accountId === account.id);
  if (!existing) throw new AppError('Save your farm details first.');
  const missing = DOCUMENT_SLOTS.filter(
    (slot) => slot.required && !submission.documents.some((document) => document.slot === slot.id),
  );
  if (missing.length > 0) {
    const first = missing[0];
    throw new AppError(`Add ${first ? first.title : 'the required documents'} before you submit.`);
  }
  if (submission.photos.length < 1) {
    throw new AppError('Add at least one farm photo.');
  }
  if (submission.photos.length > 3) {
    throw new AppError('You can add up to 3 photos.');
  }
  if (existing.status !== 'documents' && existing.status !== 'rejected') {
    throw new AppError('Save your farm details before you submit.');
  }
  const status = transition(existing.status, 'in_review');
  const profile: FarmerProfile = {
    ...existing,
    documents: submission.documents,
    photos: submission.photos,
    status,
    rejectionReason: '',
  };
  if (submission.video) profile.video = submission.video;
  return upsert(snapshot, profile);
}

export function reviewFarmer(
  snapshot: AppSnapshot,
  accountId: string,
  decision: 'verified' | 'rejected',
  reason: string,
): AppSnapshot {
  const existing = snapshot.farmers.find((item) => item.accountId === accountId);
  if (!existing) throw new AppError('That farm is not on this browser.');
  const rejectionReason = sanitizeText(reason, 200);
  if (decision === 'rejected' && rejectionReason.length < 3) {
    throw new AppError('Write a short reason for the farmer.');
  }
  const status = transition(existing.status, decision);
  const profile: FarmerProfile = {
    ...existing,
    status,
    rejectionReason: decision === 'rejected' ? rejectionReason : '',
  };
  return upsert(snapshot, profile);
}
