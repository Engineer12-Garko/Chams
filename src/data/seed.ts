import type { CatalogueFarmer } from '../domain/types';

/**
 * The fictional Nigerian farm used by the directory and the demo profile.
 * It is not an account and a demo reset does not remove it.
 */
export const SEED_FARMERS: readonly CatalogueFarmer[] = [
  {
    id: 'Billyaminu',
    fullName: 'Billy Haruna',
    farmName: 'Billy Fields',
    location: 'Katsina, Nigeria',
    about:
      'Tomatoes and maize grown in Katsina. The cool-season crop is supplied to local restaurants.',
    produce: ['Tomatoes', 'Maize'],
    phone: '+234 913 646 3874',
    initials: 'BH',
    documents: ['National ID', 'Farm registration'],
    source: 'seed',
  },
];
