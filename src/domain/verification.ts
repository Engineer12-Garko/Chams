import type { VerificationStatus } from './types';
import { AppError } from './errors';

/**
 * Legal moves for a farmer's review. The UI must not invent shortcuts:
 * a farm cannot become verified without passing through review.
 */
const NEXT: Record<VerificationStatus, readonly VerificationStatus[]> = {
  details: ['documents'],
  documents: ['details', 'in_review'],
  in_review: ['verified', 'rejected'],
  rejected: ['documents', 'in_review'],
  verified: [],
};

export function canTransition(from: VerificationStatus, to: VerificationStatus): boolean {
  return NEXT[from].includes(to);
}

export function transition(from: VerificationStatus, to: VerificationStatus): VerificationStatus {
  if (!canTransition(from, to)) {
    throw new AppError('That review step is not available yet.');
  }
  return to;
}

export function statusLabel(status: VerificationStatus): string {
  switch (status) {
    case 'details':
      return 'Details needed';
    case 'documents':
      return 'Documents needed';
    case 'in_review':
      return 'Review in progress';
    case 'verified':
      return 'Verified farmer';
    case 'rejected':
      return 'Needs attention';
    default: {
      const never: never = status;
      return never;
    }
  }
}
