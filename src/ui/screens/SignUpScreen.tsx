import { useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ZodError } from 'zod';

import { AppError } from '../../domain/errors';
import { fieldErrors, isRole, signUpSchema } from '../../domain/schemas';
import type { Role } from '../../domain/types';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError, PasswordField, TextField } from '../components/TextField';
import { signupDraft } from '../signup-draft';

export function SignUpScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp } = useSession();
  const remembered = signupDraft.read();
  const stateRole = isRole((location.state as { role?: Role } | null)?.role)
    ? (location.state as { role: Role }).role
    : null;
  const [role, setRole] = useState<Role>(remembered?.role ?? stateRole ?? 'farmer');
  const [phone, setPhone] = useState(remembered?.phone ?? '');
  const [password, setPassword] = useState(remembered?.password ?? '');
  const [confirm, setConfirm] = useState(remembered?.confirm ?? '');
  const [acceptedTerms, setAcceptedTerms] = useState(remembered?.acceptedTerms ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function remember(): void {
    signupDraft.write({ role, phone, password, confirm, acceptedTerms });
  }

  async function onSubmit(event: SyntheticEvent): Promise<void> {
    event.preventDefault();
    setFormError(null);
    const parsed = signUpSchema.safeParse({ role, phone, password, confirm, acceptedTerms });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await signUp(parsed.data);
      signupDraft.clear();
      await navigate('/verify');
    } catch (error) {
      if (error instanceof AppError && error.field) setErrors({ [error.field]: error.message });
      else if (error instanceof AppError || error instanceof ZodError) setFormError(error.message);
      else setFormError('Could not start sign up. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Create account" onBack={() => navigate('/')}>
      <form className="stack" onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="lede">
          <h2>Create your account</h2>
          <p>Use your phone number to get started.</p>
        </div>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>I am joining as</legend>
          <div className="segment">
            <button
              type="button"
              aria-pressed={role === 'farmer'}
              onClick={() => setRole('farmer')}
            >
              Farmer
            </button>
            <button type="button" aria-pressed={role === 'buyer'} onClick={() => setRole('buyer')}>
              Buyer
            </button>
          </div>
        </fieldset>
        <TextField
          label="Phone number"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+234 800 000 0000"
          value={phone}
          error={errors.phone}
          hint="We will text you a 6 digit code."
          onChange={(event) => setPhone(event.target.value)}
        />
        <PasswordField
          label="Create password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <PasswordField
          label="Confirm password"
          name="confirm"
          autoComplete="new-password"
          placeholder="Type your password again"
          value={confirm}
          error={errors.confirm}
          onChange={(event) => setConfirm(event.target.value)}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
          />
          <span>
            I agree to the{' '}
            <Link to="/terms" onClick={remember}>
              Terms
            </Link>{' '}
            and{' '}
            <Link to="/privacy" onClick={remember}>
              Privacy Policy
            </Link>
          </span>
        </label>
        {errors.acceptedTerms ? <p className="error">{errors.acceptedTerms}</p> : null}
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="column-footer" style={{ paddingInline: 0 }}>
          <Button type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send code'}
          </Button>
          <p className="text-link">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}
