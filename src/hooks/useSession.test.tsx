import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { emptySnapshot } from '../data/snapshot-repository';
import type { CharmsRepository } from '../data/repository';
import { StorageError } from '../data/storage';
import type { AppSnapshot } from '../domain/types';
import { SessionProvider, useSession } from './useSession';

const signUp = {
  role: 'farmer' as const,
  phone: '+2348030003333',
  password: 'long-enough',
  confirm: 'long-enough',
  acceptedTerms: true as const,
};

function Harness() {
  const session = useSession();
  return (
    <div>
      <p>{session.ready ? 'ready' : 'loading'}</p>
      <p>{session.warning ?? 'clear'}</p>
      <p>{session.account ? 'signed-in' : 'signed-out'}</p>
      <p>{session.farmer?.status ?? 'no-farm'}</p>
      <button type="button" onClick={() => void session.signUp(signUp)}>
        Sign up
      </button>
      <button type="button" onClick={() => void session.confirm('123456')}>
        Confirm
      </button>
      <button type="button" onClick={() => void session.signIn('+2348030003333', 'long-enough')}>
        Sign in
      </button>
      <button type="button" onClick={() => session.signOut()}>
        Sign out
      </button>
      <button type="button" onClick={() => session.startReset('+2348030003333')}>
        Start reset
      </button>
      <button type="button" onClick={() => void session.completeReset('fresh-password')}>
        Finish reset
      </button>
      <button
        type="button"
        onClick={() =>
          session.saveFarmer({
            fullName: 'Amina Yusuf',
            phone: '+2348030003333',
            email: 'amina@yusuf.farm',
            farmName: 'Yusuf Family Farm',
            location: 'Ungwan Rimi, Kaduna',
            about: 'Tomatoes in Kaduna.',
            produce: ['Tomatoes'],
            note: '',
          })
        }
      >
        Save farm
      </button>
      <button
        type="button"
        onClick={() =>
          session.submitDocuments({
            documents: [
              {
                slot: 'national_id',
                fileName: 'id.pdf',
                mediaType: 'application/pdf',
                byteSize: 4,
              },
              { slot: 'land', fileName: 'land.pdf', mediaType: 'application/pdf', byteSize: 4 },
              {
                slot: 'registration',
                fileName: 'cac.pdf',
                mediaType: 'application/pdf',
                byteSize: 4,
              },
            ],
            photos: [{ fileName: 'field.jpg', mediaType: 'image/jpeg', byteSize: 4 }],
          })
        }
      >
        Submit farm
      </button>
      <button
        type="button"
        onClick={() => session.review(session.account?.id ?? '', 'verified', '')}
      >
        Approve
      </button>
      <button type="button" onClick={() => session.resetDemo()}>
        Reset
      </button>
    </div>
  );
}

function memoryRepo(options?: {
  load?: () => AppSnapshot;
  save?: () => void;
  reset?: () => void;
}): CharmsRepository {
  let snapshot = emptySnapshot();
  return {
    load: () => (options?.load ? options.load() : snapshot),
    save: (next) => {
      options?.save?.();
      snapshot = next;
    },
    reset: () => {
      options?.reset?.();
      snapshot = emptySnapshot();
    },
  };
}

describe('SessionProvider', () => {
  afterEach(() => {
    cleanup();
  });

  it('refuses to read the session outside the provider', () => {
    expect(() => render(<Harness />)).toThrow(/Session is only available/);
  });

  it('signs up, reviews a farm, and resets when storage works', async () => {
    const user = userEvent.setup();
    render(
      <SessionProvider repository={memoryRepo()}>
        <Harness />
      </SessionProvider>,
    );
    expect(await screen.findByText('ready')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(screen.getByText('signed-in')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save farm' }));
    expect(screen.getByText('documents')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Submit farm' }));
    expect(screen.getByText('in_review')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByText('verified')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByText('signed-out')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Start reset' }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    await user.click(screen.getByRole('button', { name: 'Finish reset' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('signed-out')).toBeInTheDocument();
    expect(screen.getByText('clear')).toBeInTheDocument();
  });

  it('explains a blocked or broken read', async () => {
    const { unmount } = render(
      <SessionProvider
        repository={memoryRepo({
          load: () => {
            throw new StorageError('blocked');
          },
        })}
      >
        <Harness />
      </SessionProvider>,
    );
    expect(await screen.findByText('blocked')).toBeInTheDocument();
    unmount();
    render(
      <SessionProvider
        repository={memoryRepo({
          load: () => {
            throw new Error('broken');
          },
        })}
      >
        <Harness />
      </SessionProvider>,
    );
    expect(await screen.findByText(/could not be read/)).toBeInTheDocument();
  });

  it('keeps working in memory when a save fails, and does not wipe the screen when reset fails', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <SessionProvider
        repository={memoryRepo({
          save: () => {
            throw new StorageError('full');
          },
        })}
      >
        <Harness />
      </SessionProvider>,
    );
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));
    expect(await screen.findByText('full')).toBeInTheDocument();
    unmount();
    cleanup();
    render(
      <SessionProvider
        repository={memoryRepo({
          save: () => {
            throw new Error('disk');
          },
          reset: () => {
            throw new Error('nope');
          },
        })}
      >
        <Harness />
      </SessionProvider>,
    );
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));
    expect(await screen.findByText(/Could not save/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(await screen.findByText(/Could not reset/)).toBeInTheDocument();
    cleanup();
    render(
      <SessionProvider
        repository={memoryRepo({
          reset: () => {
            throw new StorageError('locked');
          },
        })}
      >
        <Harness />
      </SessionProvider>,
    );
    await user.click(await screen.findByRole('button', { name: 'Reset' }));
    expect(await screen.findByText('locked')).toBeInTheDocument();
    expect(screen.getByText('signed-out')).toBeInTheDocument();
  });
});
