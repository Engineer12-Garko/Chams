import { describe, expect, it } from 'vitest';

import { emptySnapshot, SnapshotRepository } from '../data/snapshot-repository';
import { memoryStore } from '../data/storage';
import { beginSignUp, confirmCode, login } from './auth-service';
import { recommend, searchFarmers } from './catalog-service';
import { saveFarmerDetails, submitFarmer } from './farmer-service';

const signUp = {
  role: 'farmer' as const,
  phone: '+2348030000000',
  password: 'long-enough',
  confirm: 'long-enough',
  acceptedTerms: true as const,
};

describe('auth and catalogue', () => {
  it('signs up, rejects a short code, then accepts 123456', async () => {
    let snapshot = emptySnapshot();
    snapshot = await beginSignUp(snapshot, signUp);
    expect(() => confirmCode(snapshot, '12')).toThrow(/6 digit/);
    const confirmed = confirmCode(snapshot, '123456');
    expect(confirmed.path).toBe('/farmer/details');
    expect(confirmed.snapshot.session?.role).toBe('farmer');
    await expect(login(confirmed.snapshot, '+2348030000000', 'wrong-pass')).rejects.toThrow(
      /password/,
    );
    const again = await login(confirmed.snapshot, '+234 803 000 0000', 'long-enough');
    expect(again.path).toBe('/farmer/details');
  });

  it('round-trips a session through the repository', async () => {
    const repo = new SnapshotRepository(memoryStore());
    const signed = await beginSignUp(emptySnapshot(), signUp);
    const confirmed = confirmCode(signed, '123456');
    repo.save(confirmed.snapshot);
    expect(repo.load().session?.accountId).toBe(confirmed.snapshot.session?.accountId);
    repo.reset();
    expect(repo.load().accounts).toHaveLength(0);
  });

  it('finds Katsina and recommends tomatoes', () => {
    expect(searchFarmers(emptySnapshot(), 'Katsina').map((farm) => farm.farmName)).toContain(
      'Billy Fields',
    );
    expect(searchFarmers(emptySnapshot(), 'zzzz')).toHaveLength(0);
    const tomatoes = recommend(emptySnapshot(), ['Tomatoes']);
    expect(tomatoes.some((farm) => farm.produce.includes('Tomatoes'))).toBe(true);
  });

  it('submits a farm only with required documents and a photo', async () => {
    const signed = await beginSignUp(emptySnapshot(), signUp);
    const confirmed = confirmCode(signed, '123456');
    const saved = saveFarmerDetails(confirmed.snapshot, {
      fullName: 'Amina Yusuf',
      phone: '+2348030000000',
      email: 'amina@farm.test',
      farmName: 'Yusuf Family Farm',
      location: 'Ungwan Rimi, Kaduna',
      about: 'Tomatoes in Kaduna.',
      produce: ['Tomatoes'],
      note: '',
    });
    expect(saved.farmers[0]?.location).toBe('Ungwan Rimi, Kaduna');
    expect(() => submitFarmer(saved, { documents: [], photos: [] })).toThrow(/National ID/);
    const submitted = submitFarmer(saved, {
      documents: [
        { slot: 'national_id', fileName: 'id.pdf', mediaType: 'application/pdf', byteSize: 12 },
        { slot: 'land', fileName: 'land.pdf', mediaType: 'application/pdf', byteSize: 12 },
        { slot: 'registration', fileName: 'cac.pdf', mediaType: 'application/pdf', byteSize: 12 },
      ],
      photos: [{ fileName: 'field.jpg', mediaType: 'image/jpeg', byteSize: 20 }],
    });
    expect(submitted.farmers[0]?.status).toBe('in_review');
  });
});
