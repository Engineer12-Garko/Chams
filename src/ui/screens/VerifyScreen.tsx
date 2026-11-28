import {
  useRef,
  useState,
  type ClipboardEvent,
  type SyntheticEvent,
  type KeyboardEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { formatPhone } from '../../domain/phone';
import { formatTimer, useCountdown } from '../../hooks/useCountdown';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError } from '../components/TextField';

const LENGTH = 6;

export function VerifyScreen() {
  const navigate = useNavigate();
  const { snapshot, confirm } = useSession();
  const pending = snapshot.pending;
  const [digits, setDigits] = useState<string[]>(() => Array.from({ length: LENGTH }, () => ''));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [timerToken, setTimerToken] = useState(0);
  const left = useCountdown(45, timerToken);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  if (!pending) {
    return (
      <Screen title="Verify phone" onBack={() => navigate('/signup')}>
        <div className="lede">
          <h2>Enter the 6 digit code</h2>
          <p className="quiet-14">
            Start from create account or forgot password so we know which number to check.
          </p>
        </div>
        <p className="text-link">
          <Link to="/signup">Create an account</Link>
        </p>
      </Screen>
    );
  }

  function write(index: number, value: string): void {
    const next = [...digits];
    next[index] = value;
    setDigits(next);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>): void {
    const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!text) return;
    event.preventDefault();
    const next = Array.from({ length: LENGTH }, (_, index) => text[index] ?? '');
    setDigits(next);
    inputs.current[Math.min(text.length, LENGTH - 1)]?.focus();
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  async function onSubmit(event: SyntheticEvent): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const path = confirm(digits.join(''));
      await navigate(path);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.message : 'Could not verify that code.');
    } finally {
      setBusy(false);
    }
  }

  const phone = formatPhone(pending.phone);

  return (
    <Screen
      title="Verify phone"
      onBack={() => navigate(pending.intent === 'reset' ? '/forgot' : '/signup')}
    >
      <form onSubmit={(event) => void onSubmit(event)}>
        <div className="lede">
          <h2>Enter the 6 digit code</h2>
          <p className="quiet-14">We sent a code to {phone}.</p>
          <p className="text-link left">
            <button
              type="button"
              className="ghost static plain"
              onClick={() => navigate(pending.intent === 'reset' ? '/forgot' : '/signup')}
            >
              Wrong number?
            </button>
          </p>
        </div>
        <div className="otp" role="group" aria-label="Six digit code">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1}`}
              aria-invalid={error ? true : undefined}
              maxLength={1}
              value={digit}
              onPaste={onPaste}
              onKeyDown={(event) => onKeyDown(index, event)}
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, '').slice(-1);
                write(index, value);
                if (value && index < LENGTH - 1) inputs.current[index + 1]?.focus();
              }}
            />
          ))}
        </div>
        <p className="text-link spaced" aria-live="polite">
          {left > 0 ? (
            `Resend code in ${formatTimer(left)}`
          ) : (
            <button
              type="button"
              className="ghost static"
              onClick={() => setTimerToken((token) => token + 1)}
            >
              Resend code
            </button>
          )}
        </p>
        <div className="panel">
          <strong>Did not get a text?</strong>
          <p>
            In this demo any 6 digit code works. Check your signal, then tap Resend when the timer
            ends.
          </p>
        </div>
        {error ? <FieldError>{error}</FieldError> : null}
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Checking…' : 'Verify and continue'}
          </Button>
          <p className="text-link">
            <Link to={pending.intent === 'reset' ? '/forgot' : '/signup'}>
              Use a different number
            </Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}
