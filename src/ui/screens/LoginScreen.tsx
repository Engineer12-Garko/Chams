import { useRef, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { fieldErrors, loginSchema } from '../../domain/schemas';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError, PasswordField, TextField } from '../components/TextField';
import { focusFirstInvalid } from '../focus';

function returnPath(from: unknown, home: string): string {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) return home;
  if (['/login', '/signup', '/verify', '/forgot', '/reset-password'].includes(from)) return home;
  if (home.includes('/details') || home.includes('/documents')) return home;
  return from;
}

export function LoginScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useSession();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const from = (location.state as { from?: string } | null)?.from;

  async function onSubmit(event: SyntheticEvent): Promise<void> {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ phone, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      focusFirstInvalid(formRef.current);
      return;
    }
    setErrors({});
    setFormError(null);
    setBusy(true);
    try {
      const path = await signIn(parsed.data.phone, parsed.data.password);
      await navigate(returnPath(from, path));
    } catch (error) {
      if (error instanceof AppError && error.field) setErrors({ [error.field]: error.message });
      else setFormError(error instanceof AppError ? error.message : 'Could not log in.');
      focusFirstInvalid(formRef.current);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Log in" onBack={() => navigate('/')}>
      <form ref={formRef} onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="lede">
          <h2>Welcome back</h2>
          <p className="quiet-14">Log in with your phone number and password.</p>
          <p className="hint">
            A new number that is not stored yet opens farmer onboarding in this demo.
          </p>
        </div>
        <TextField
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+234 800 000 0000"
          value={phone}
          error={errors.phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p className="text-link right">
          <Link to="/forgot">Forgot password?</Link>
        </p>
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Checking…' : 'Log in'}
          </Button>
          <p className="text-link">
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}
