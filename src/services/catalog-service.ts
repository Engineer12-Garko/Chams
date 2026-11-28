import { DOCUMENT_SLOTS, initials } from '../domain/produce';
import type {
  AppSnapshot,
  CatalogueFarmer,
  FarmerProfile,
  VerificationStatus,
} from '../domain/types';
import { SEED_FARMERS } from '../data/seed';

export type ProfileView = CatalogueFarmer & {
  status: VerificationStatus | 'verified';
  photos: string[];
  rejectionReason: string;
};

function fromProfile(profile: FarmerProfile): CatalogueFarmer {
  const documents = profile.documents.map((document) => {
    const slot = DOCUMENT_SLOTS.find((item) => item.id === document.slot);
    return slot?.title ?? document.fileName;
  });
  const entry: CatalogueFarmer = {
    id: `demo:${profile.accountId}`,
    fullName: profile.fullName,
    farmName: profile.farmName,
    location: profile.location,
    about: profile.about,
    produce: profile.produce,
    phone: profile.phone,
    initials: initials(profile.fullName),
    documents,
    source: 'demo',
  };
  if (profile.video?.durationSeconds) {
    const seconds = Math.round(profile.video.durationSeconds);
    entry.videoLabel = `0:${String(seconds).padStart(2, '0')}`;
  }
  return entry;
}

/** Seed farms plus demo farms a reviewer has marked verified. */
export function catalogue(snapshot: AppSnapshot): CatalogueFarmer[] {
  const approved = snapshot.farmers
    .filter((farmer) => farmer.status === 'verified')
    .map(fromProfile);
  return [...SEED_FARMERS, ...approved];
}

export function getFarmer(snapshot: AppSnapshot, id: string): CatalogueFarmer | undefined {
  return catalogue(snapshot).find((farmer) => farmer.id === id);
}

export function searchFarmers(snapshot: AppSnapshot, query: string): CatalogueFarmer[] {
  const needle = query.trim().toLowerCase();
  const farms = catalogue(snapshot);
  if (!needle) return farms;
  return farms.filter((farmer) => {
    const haystack = [
      farmer.fullName,
      farmer.farmName,
      farmer.location,
      farmer.about,
      ...farmer.produce,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/**
 * Prefer farms that share a product with the buyer. If nothing overlaps,
 * return the first farms so the home screen is never a blank success state.
 */
export function recommend(snapshot: AppSnapshot, products: readonly string[]): CatalogueFarmer[] {
  const farms = catalogue(snapshot);
  if (products.length === 0) return farms.slice(0, 4);
  const wanted = new Set(products.map((product) => product.toLowerCase()));
  const matched = farms.filter((farmer) =>
    farmer.produce.some((product) => wanted.has(product.toLowerCase())),
  );
  return (matched.length > 0 ? matched : farms).slice(0, 4);
}

export function demoProfile(snapshot: AppSnapshot, accountId: string): FarmerProfile | undefined {
  return snapshot.farmers.find((farmer) => farmer.accountId === accountId);
}

/** Public profile, including a demo farm that is still in review (for the owner’s preview). */
export function viewProfile(snapshot: AppSnapshot, id: string): ProfileView | undefined {
  const seed = SEED_FARMERS.find((farmer) => farmer.id === id);
  if (seed) {
    return { ...seed, status: 'verified', photos: [], rejectionReason: '' };
  }
  if (!id.startsWith('demo:')) return undefined;
  const accountId = id.slice('demo:'.length);
  const profile = demoProfile(snapshot, accountId);
  if (!profile) return undefined;
  return {
    ...fromProfile(profile),
    status: profile.status,
    photos: profile.photos.flatMap((photo) => (photo.previewUrl ? [photo.previewUrl] : [])),
    rejectionReason: profile.rejectionReason,
  };
}
