import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ErrorBoundary } from '../../app/ErrorBoundary';
import { Button } from './Button';
import { Chip, ProgressTrack } from './Chip';
import { BackIcon, CheckIcon, Chevron, Mark, PlayIcon, PlusIcon } from './Icons';
import { LoadingScreen, Screen } from './Screen';
import { FieldError, PasswordField, TextField } from './TextField';

function Chips() {
  const [on, setOn] = useState(false);
  return <Chip label="Tomatoes" pressed={on} onToggle={() => setOn((current) => !current)} />;
}

describe('shared controls', () => {
  it('renders the column, a labelled field, and a password that can be shown', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Mark />
        <BackIcon />
        <Chevron />
        <CheckIcon />
        <PlusIcon />
        <PlayIcon />
        <Screen
          title="Log in"
          onBack={() => undefined}
          footer={<Button>Log in</Button>}
          tone="light"
        >
          <TextField
            label="Phone number"
            hint="We will text you a 6 digit code."
            error="Enter a phone number starting with +234."
          />
          <TextField multiline label="About your farm" />
          <PasswordField label="Password" />
          <FieldError>Could not log in.</FieldError>
          <ProgressTrack filled={2} label="Step 2 of 3, your documents" />
          <Chips />
        </Screen>
        <LoadingScreen />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent(/phone number/);
    expect(screen.getByText('Could not log in.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Step 2 of 3, your documents' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.getByRole('button', { name: 'Hide' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Tomatoes' }));
    expect(screen.getByRole('button', { name: 'Tomatoes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Back' }));
  });

  it('recovers when Back to home is pressed after a render error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const user = userEvent.setup();
    let shouldThrow = true;
    function MaybeBoom() {
      if (shouldThrow) throw new Error('boom');
      return <p>Welcome recovered</p>;
    }
    render(
      <ErrorBoundary>
        <MaybeBoom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: 'Back to home' }));
    expect(screen.getByText('Welcome recovered')).toBeInTheDocument();
  });
});
