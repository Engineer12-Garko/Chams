import type { BuyerType, DocumentSlot } from './types';

export const FARMER_PRODUCE = [
  'Tomatoes',
  'Pepper',
  'Yam',
  'Cassava',
  'Maize',
  'Poultry',
  'Eggs',
  'Fish',
] as const;

export const BUYER_PRODUCTS = [
  'Tomatoes',
  'Pepper',
  'Yam',
  'Cassava',
  'Rice',
  'Maize',
  'Poultry',
  'Eggs',
  'Fish',
  'Leafy greens',
] as const;

export const BUYER_TYPE_OPTIONS: readonly { value: BuyerType; label: string }[] = [
  { value: 'household', label: 'Household' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'retail', label: 'Retail shop' },
  { value: 'wholesaler', label: 'Wholesaler' },
  { value: 'processor', label: 'Processor' },
  { value: 'institution', label: 'Institution' },
];

export type DocumentSlotCopy = {
  id: DocumentSlot;
  title: string;
  hint: string;
  required: boolean;
};

export const DOCUMENT_SLOTS: readonly DocumentSlotCopy[] = [
  {
    id: 'national_id',
    title: 'National ID or passport',
    hint: 'Proves who you are',
    required: true,
  },
  {
    id: 'land',
    title: 'Proof of land',
    hint: 'Ownership or lease agreement',
    required: true,
  },
  {
    id: 'registration',
    title: 'Farm or business registration',
    hint: 'CAC or local council certificate',
    required: true,
  },
  {
    id: 'association',
    title: 'Association letter',
    hint: 'Cooperative or farmers group',
    required: false,
  },
  {
    id: 'other',
    title: 'Other document',
    hint: 'Anything that supports your farm',
    required: false,
  },
];

/** Add `value` to the list, or remove it when it is already selected. */
export function toggleItem(list: readonly string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function buyerTypeLabel(value: BuyerType): string {
  return BUYER_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const letters = parts.map((part) => part[0] ?? '').join('');
  return letters.toUpperCase() || 'F';
}
