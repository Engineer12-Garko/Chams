import { describe, expect, it } from 'vitest';

import { emptySnapshot } from '../data/snapshot-repository';
import { digestPassword } from '../domain/password';
import type { AppSnapshot, FarmerProfile } from '../domain/types';
import {
  beginPasswordReset,
  beginSignUp,
  confirmCode,
  finishPasswordReset,
  login,
  logout,
  requireRole,
} from './auth-service';
import { assertBuyer, currentBuyer, saveBuyerDetails } from './buyer-service';
import { catalogue, getFarmer, recommend, searchFarmers, viewProfile } from './catalog-service';
import { reviewFarmer, saveFarmerDetails, submitFarmer } from './farmer-service';

const signUp = {
  role: 'farmer' as const,
  phone: '+2348030001111',
  password: 'long-enough',
  confirm: 'long-enough',
  acceptedTerms: true as const,
};

const farmerInput = {
  fullName: 'Amina Yusuf',
  phone: '+2348030001111',
  email: 'amina@yusuf.farm',
  farmName: 'Yusuf Family Farm',
  location: 'Ungwan Rimi, Kaduna',
  about: 'Tomatoes in Kaduna.',
  produce: ['Tomatoes', 'Pepper'],
  note: 'Call in the morning.',
};

const docs = [
  { slot: 'national_id' as const, fileName: 'id.pdf', mediaType: 'application/pdf', byteSize: 12 },
  { slot: 'land' as const, fileName: 'land.pdf', mediaType: 'application/pdf', byteSize: 12 },
  {
    slot: 'registration' as const,
    fileName: 'cac.pdf',
    mediaType: 'application/pdf',
    byteSize: 12,
  },
];

const photo = {
  fileName: 'field.jpg',
  mediaType: 'image/jpeg',
  byteSize: 20,
  previewUrl: 'data:image/jpeg,abc',
};

async function farmerReady(): Promise<AppSnapshot> {
  const pending = await beginSignUp(emptySnapshot(), signUp);
  const confirmed = confirmCode(pending, '123456');
  return saveFarmerDetails(confirmed.snapshot, farmerInput);
}

describe('auth edges', () => {
  it('refuses a second account on the same phone and a code with no pending sign-up', async () => {
    const pending = await beginSignUp(emptySnapshot(), signUp);
    const confirmed = confirmCode(pending, '123456');
    await expect(beginSignUp(confirmed.snapshot, signUp)).rejects.toThrow(/already has an account/);
    expect(() => confirmCode(emptySnapshot(), '123456')).toThrow(/Start again/);
  });

  it('creates a farmer for an unknown phone and sends each known role home', async () => {
    const created = await login(emptySnapshot(), '08030001111', 'long-enough');
    expect(created.path).toBe('/farmer/details');

    const pending = await beginSignUp(emptySnapshot(), {
      ...signUp,
      role: 'buyer',
      phone: '+2348030002222',
    });
    const buyer = confirmCode(pending, '000000');
    expect(buyer.path).toBe('/buyer/details');
    const loggedIn = await login(buyer.snapshot, '+2348030002222', 'long-enough');
    expect(loggedIn.path).toBe('/buyer/details');

    const withBuyer = saveBuyerDetails(loggedIn.snapshot, {
      fullName: 'Chidi Okafor',
      phone: '+2348030002222',
      idNumber: '12345678901',
      homeAddress: '12 Market Road, Enugu',
      shopAddress: '',
      buyerType: 'retail',
      products: ['Rice'],
    });
    expect(currentBuyer(withBuyer)?.fullName).toBe('Chidi Okafor');
    expect(assertBuyer(withBuyer).buyerType).toBe('retail');
    const home = await login(withBuyer, '08030002222', 'long-enough');
    expect(home.path).toBe('/buyer/home');
    expect(logout(home.snapshot).session).toBeNull();
  });

  it('routes a farmer by verification status and replaces a password', async () => {
    const saved = await farmerReady();
    expect((await login(saved, signUp.phone, signUp.password)).path).toBe('/farmer/documents');

    const submitted = submitFarmer(saved, { documents: docs, photos: [photo] });
    expect((await login(submitted, signUp.phone, signUp.password)).path).toBe('/farmer/home');

    const rejected = reviewFarmer(
      submitted,
      submitted.farmers[0]!.accountId,
      'rejected',
      'Blurry land deed.',
    );
    expect((await login(rejected, signUp.phone, signUp.password)).path).toBe('/farmer/documents');
    const again = saveFarmerDetails(rejected, {
      ...farmerInput,
      about: 'Updated after the review note.',
    });
    expect(again.farmers[0]?.status).toBe('rejected');
    expect(again.farmers[0]?.documents).toHaveLength(3);

    const resetPending = beginPasswordReset(again, '08030001111');
    await expect(finishPasswordReset(resetPending, 'another-password')).rejects.toThrow(
      /Verify the code/,
    );
    const confirmed = confirmCode(resetPending, '654321');
    expect(confirmed.path).toBe('/reset-password');
    const finished = await finishPasswordReset(confirmed.snapshot, 'another-password');
    expect(finished.path).toBe('/farmer/documents');
    await expect(login(finished.snapshot, signUp.phone, signUp.password)).rejects.toThrow(
      /password/,
    );
    expect((await login(finished.snapshot, signUp.phone, 'another-password')).path).toBe(
      '/farmer/documents',
    );
  });

  it('refuses a reset when the account disappeared and a role the session does not have', async () => {
    const pending = await beginSignUp(emptySnapshot(), signUp);
    const confirmed = confirmCode(pending, '123456');
    const reset = confirmCode(beginPasswordReset(confirmed.snapshot, signUp.phone), '123456');
    const missing = { ...reset.snapshot, accounts: [] };
    await expect(finishPasswordReset(missing, 'another-password')).rejects.toThrow(/no longer/);
    expect(() => requireRole(confirmed.snapshot, 'buyer')).toThrow(/Log in/);
    expect(() => requireRole({ ...confirmed.snapshot, accounts: [] }, 'farmer')).toThrow(/Log in/);
    expect(() => beginPasswordReset(emptySnapshot(), '+2348030009999')).toThrow(/No account/);
    expect(currentBuyer(emptySnapshot())).toBeNull();
    expect(() => assertBuyer(confirmed.snapshot)).toThrow(/buyer profile/);
  });

  it('does not reuse a digest across salts', async () => {
    const first = await digestPassword('long-enough', 'one');
    const second = await digestPassword('long-enough', 'two');
    expect(first).not.toBe(second);
  });
});

describe('farmer review and catalogue', () => {
  it('blocks a locked profile, a thin upload, and a review shortcut', async () => {
    const saved = await farmerReady();
    expect(() => submitFarmer(saved, { documents: [], photos: [] })).toThrow(/National ID/);
    expect(() => submitFarmer(saved, { documents: docs, photos: [] })).toThrow(
      /at least one farm photo/,
    );
    expect(() =>
      submitFarmer(saved, { documents: docs, photos: [photo, photo, photo, photo] }),
    ).toThrow(/up to 3/);
    expect(() => submitFarmer(emptySnapshot(), { documents: docs, photos: [photo] })).toThrow(
      /Log in/,
    );

    const submitted = submitFarmer(saved, {
      documents: docs,
      photos: [photo],
      video: { fileName: 'tour.mp4', mediaType: 'video/mp4', byteSize: 40, durationSeconds: 8 },
    });
    expect(() => saveFarmerDetails(submitted, farmerInput)).toThrow(/already with the reviewer/);
    expect(() => reviewFarmer(submitted, 'missing', 'verified', '')).toThrow(/not on this browser/);
    expect(() =>
      reviewFarmer(submitted, submitted.farmers[0]!.accountId, 'rejected', 'no'),
    ).toThrow(/short reason/);
    expect(() => reviewFarmer(saved, saved.farmers[0]!.accountId, 'verified', '')).toThrow(
      /not available/,
    );

    const approved = reviewFarmer(submitted, submitted.farmers[0]!.accountId, 'verified', '');
    expect(approved.farmers[0]?.status).toBe('verified');
    expect(approved.farmers[0]?.rejectionReason).toBe('');
    const listed = catalogue(approved);
    expect(listed.some((farm) => farm.id.startsWith('demo:'))).toBe(true);
    expect(getFarmer(approved, listed.at(-1)!.id)?.videoLabel).toBe('0:08');
    const view = viewProfile(approved, listed.at(-1)!.id);
    expect(view?.photos).toEqual(['data:image/jpeg,abc']);
    expect(view?.status).toBe('verified');
    expect(viewProfile(approved, 'Billyaminu')?.status).toBe('verified');
    expect(viewProfile(approved, 'Billyaminu')?.phone.replace(/\s/g, '')).toBe('+2348000000000');
    expect(viewProfile(approved, 'Billyaminu')?.source).toBe('seed');
    expect(viewProfile(approved, 'nope')).toBeUndefined();
    expect(viewProfile(approved, 'demo:missing')).toBeUndefined();
    expect(catalogue(emptySnapshot())).toHaveLength(1);
    expect(searchFarmers(approved, '  ')).toHaveLength(2);
    expect(searchFarmers(approved, 'Billy Fields').length).toBeGreaterThan(0);
    expect(recommend(approved, []).length).toBeLessThanOrEqual(4);
    expect(recommend(approved, ['Not a crop'])[0]?.fullName).toBeTruthy();
  });

  it('keeps an in-review farm out of the public list', async () => {
    const saved = await farmerReady();
    const submitted = submitFarmer(saved, { documents: docs, photos: [photo] });
    expect(catalogue(submitted).some((farm) => farm.source === 'demo')).toBe(false);
    const profile = submitted.farmers[0] as FarmerProfile;
    expect(profile.video).toBeUndefined();
  });
});
