import type { CatalogueFarmer } from '../domain/types';

/**
 * Fictional Nigerian farms used by the directory and the designed profile.
 * They are not accounts and a demo reset does not remove them.
 */
export const SEED_FARMERS: readonly CatalogueFarmer[] = [
  {
    id: 'amina-yusuf',
    fullName: 'Amina Yusuf',
    farmName: 'Yusuf Family Farm',
    location: 'Kaduna',
    about:
      'Third-generation family farm in Kaduna. We grow tomatoes and pepper in open fields and raise layers for fresh eggs. Harvest every week.',
    produce: ['Tomatoes', 'Pepper', 'Eggs'],
    phone: '+2348031112233',
    initials: 'AY',
    videoLabel: '0:48',
    documents: ['National ID', 'Proof of land', 'Farm registration'],
    source: 'seed',
  },
  {
    id: 'ibrahim-danladi',
    fullName: 'Ibrahim Danladi',
    farmName: 'Danladi Grains',
    location: 'Kano',
    about:
      'We grow maize and rice on the Kano plain and bag it the week it is cut. Buyers in the city can collect from the farm gate.',
    produce: ['Maize', 'Rice'],
    phone: '+2348022223344',
    initials: 'ID',
    documents: ['National ID', 'Proof of land', 'Farm registration'],
    source: 'seed',
  },
  {
    id: 'ngozi-okeke',
    fullName: 'Ngozi Okeke',
    farmName: 'Okeke Greens',
    location: 'Enugu',
    about:
      'Leafy greens, pepper, and cassava from a family plot outside Enugu. We cut greens at dawn on market days.',
    produce: ['Leafy greens', 'Pepper', 'Cassava'],
    phone: '+2348035556677',
    initials: 'NO',
    documents: ['National ID', 'Proof of land'],
    source: 'seed',
  },
  {
    id: 'tunde-bakare',
    fullName: 'Tunde Bakare',
    farmName: 'Bakare Poultry',
    location: 'Ogun',
    about:
      'Layers and broilers in Ogun. Eggs go out twice a week and birds are booked ahead by restaurants.',
    produce: ['Poultry', 'Eggs'],
    phone: '+2348098887766',
    initials: 'TB',
    documents: ['National ID', 'Farm registration'],
    source: 'seed',
  },
  {
    id: 'fatima-bello',
    fullName: 'Fatima Bello',
    farmName: 'Bello Fisheries',
    location: 'Kebbi',
    about:
      'Catfish ponds in Kebbi. We harvest to order and can smoke a portion if you ask a day ahead.',
    produce: ['Fish'],
    phone: '+2347012345678',
    initials: 'FB',
    documents: ['National ID', 'Proof of land'],
    source: 'seed',
  },
  {
    id: 'chinedu-eze',
    fullName: 'Chinedu Eze',
    farmName: 'Eze Roots',
    location: 'Benue',
    about:
      'Yam and cassava from Benue. Tubers are sorted by size and can be delivered to the nearest market.',
    produce: ['Yam', 'Cassava'],
    phone: '+2348123456789',
    initials: 'CE',
    documents: ['National ID', 'Proof of land', 'Association letter'],
    source: 'seed',
  },
  {
    id: 'halima-sani',
    fullName: 'Halima Sani',
    farmName: 'Sani Fields',
    location: 'Plateau',
    about:
      'Tomatoes and maize on the Plateau. The cool season crop is the one restaurants ask for.',
    produce: ['Tomatoes', 'Maize'],
    phone: '+2348039876543',
    initials: 'HS',
    documents: ['National ID', 'Farm registration'],
    source: 'seed',
  },
  {
    id: 'seyi-adeyemi',
    fullName: 'Seyi Adeyemi',
    farmName: 'Adeyemi Produce',
    location: 'Oyo',
    about:
      'Pepper and tomatoes grown for shops in Ibadan. We pack in crates and can split a crate for a smaller buyer.',
    produce: ['Pepper', 'Tomatoes'],
    phone: '+2348054321098',
    initials: 'SA',
    documents: ['National ID', 'Proof of land'],
    source: 'seed',
  },
];
