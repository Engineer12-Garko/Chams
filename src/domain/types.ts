/** Roles, verification, and the persisted document. No I/O lives here. */

export const ROLES = ['farmer', 'buyer'] as const;
export type Role = (typeof ROLES)[number];

export const VERIFICATION_STATUSES = [
  'details',
  'documents',
  'in_review',
  'verified',
  'rejected',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const BUYER_TYPES = [
  'household',
  'restaurant',
  'retail',
  'wholesaler',
  'processor',
  'institution',
] as const;
export type BuyerType = (typeof BUYER_TYPES)[number];

export const DOCUMENT_SLOT_IDS = [
  'national_id',
  'land',
  'registration',
  'association',
  'other',
] as const;
export type DocumentSlot = (typeof DOCUMENT_SLOT_IDS)[number];

export type Account = {
  id: string;
  role: Role;
  phone: string;
  salt: string;
  passwordDigest: string;
  createdAt: string;
};

export type DocumentRecord = {
  slot: DocumentSlot;
  fileName: string;
  mediaType: string;
  byteSize: number;
};

/** A photo or video the browser accepted. Bytes stay local; only a small preview is kept. */
export type MediaRecord = {
  fileName: string;
  mediaType: string;
  byteSize: number;
  previewUrl?: string;
  durationSeconds?: number;
};

export type FarmerProfile = {
  accountId: string;
  fullName: string;
  phone: string;
  email: string;
  farmName: string;
  about: string;
  produce: string[];
  note: string;
  status: VerificationStatus;
  rejectionReason: string;
  documents: DocumentRecord[];
  photos: MediaRecord[];
  video?: MediaRecord;
  location: string;
};

export type BuyerProfile = {
  accountId: string;
  fullName: string;
  phone: string;
  idNumber: string;
  homeAddress: string;
  shopAddress: string;
  buyerType: BuyerType;
  products: string[];
};

export type Session = {
  accountId: string;
  role: Role;
};

export type PendingIntent = 'signup' | 'reset';

/** A phone check that has not finished. `confirmed` is set for password reset after the code. */
export type PendingAuth = {
  intent: PendingIntent;
  role: Role;
  phone: string;
  salt: string;
  passwordDigest: string;
  confirmed: boolean;
};

export type AppSnapshot = {
  accounts: Account[];
  farmers: FarmerProfile[];
  buyers: BuyerProfile[];
  session: Session | null;
  pending: PendingAuth | null;
};

/** A farm the directory can show. Seed farms and approved demo farms share this shape. */
export type CatalogueFarmer = {
  id: string;
  fullName: string;
  farmName: string;
  location: string;
  about: string;
  produce: string[];
  phone: string;
  initials: string;
  videoLabel?: string;
  documents: readonly string[];
  source: 'seed' | 'demo';
};
