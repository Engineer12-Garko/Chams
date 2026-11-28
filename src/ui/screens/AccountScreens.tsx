import { useRef, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { fieldErrors, loginSchema, passwordField, resetPasswordSchema } from '../../domain/schemas';
import { useBackNavigation } from '../../hooks/useBackNavigation';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError, PasswordField, TextField } from '../components/TextField';
import { focusFirstInvalid } from '../focus';

export function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const { startReset } = useSession();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(event: SyntheticEvent): Promise<void> {
    event.preventDefault();
    const parsed = loginSchema.shape.phone.safeParse(phone);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a phone number starting with +234.');
      focusFirstInvalid(formRef.current);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      startReset(parsed.data);
      await navigate('/verify');
    } catch (caught) {
      setError(caught instanceof AppError ? caught.message : 'Could not start a reset.');
      focusFirstInvalid(formRef.current);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Forgot password" onBack={() => navigate('/login')}>
      <form ref={formRef} onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="lede">
          <h2>Reset your password</h2>
          <p>We will check this number with a 6 digit code, then you can choose a new password.</p>
        </div>
        <TextField
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+234 800 000 0000"
          value={phone}
          error={error ?? undefined}
          onChange={(event) => setPhone(event.target.value)}
        />
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send code'}
          </Button>
          <p className="text-link">
            <Link to="/login">Back to log in</Link>
          </p>
        </div>
      </form>
    </Screen>
  );
}

export function ResetPasswordScreen() {
  const navigate = useNavigate();
  const { snapshot, completeReset } = useSession();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = snapshot.pending;

  if (!pending?.confirmed) {
    return (
      <Screen title="New password" onBack={() => navigate('/forgot')}>
        <div className="lede">
          <h2>Verify your number first</h2>
          <p>The code confirms it is your phone before the password changes.</p>
        </div>
        <p className="text-link">
          <Link to="/forgot">Forgot password?</Link>
        </p>
      </Screen>
    );
  }

  async function onSubmit(event: SyntheticEvent): Promise<void> {
    event.preventDefault();
    const parsed = resetPasswordSchema.safeParse({ password, confirm });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    const strength = passwordField.safeParse(parsed.data.password);
    if (!strength.success) {
      setErrors(fieldErrors(strength.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const path = await completeReset(parsed.data.password);
      await navigate(path);
    } catch (caught) {
      setFormError(caught instanceof AppError ? caught.message : 'Could not save that password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="New password" onBack={() => navigate('/forgot')}>
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="lede">
          <h2>Choose a new password</h2>
          <p>Use at least 8 characters. This replaces the password on this browser.</p>
        </div>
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
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save password'}
          </Button>
        </div>
      </form>
    </Screen>
  );
}

export function LegalScreen({ kind }: { kind: 'terms' | 'privacy' }) {
  const back = useBackNavigation('/signup');
  const title = kind === 'terms' ? 'Terms' : 'Privacy';
  return (
    <Screen title={title} onBack={back}>
      {kind === 'terms' ? (
        <div className="lede">
          <h2>Terms of use</h2>
          <p>
            Charms is a demonstration. Nothing here is a real marketplace, a contract to buy
            produce, or a check of anyone’s identity. Profiles you create stay in this browser until
            you reset the demo. Do not upload a real identity document.
          </p>
          <p>By continuing you agree to use the demo only for trying the screens.</p>
        </div>
      ) : (
        <div className="lede">
          <h2>Privacy</h2>
          <p>
            This demo has no server. Your name, phone, password digest, and file names are stored in
            localStorage on this device. Photos small enough to preview are stored with them.
            Clearing site data, or using Reset demo, removes what you added. Seeded farms are part
            of the app and are not personal data.
          </p>
        </div>
      )}
    </Screen>
  );
}

export function NotFoundScreen() {
  return (
    <Screen title="Charms">
      <div className="lede">
        <h2>That page is not in Charms</h2>
        <p>The link may be old. Head back to the welcome screen.</p>
      </div>
      <p className="text-link">
        <Link to="/">Back to home</Link>
      </p>
    </Screen>
  );
}

export function ResetDemoScreen() {
  const navigate = useNavigate();
  const back = useBackNavigation('/');
  const { resetDemo } = useSession();
  return (
    <Screen title="Reset demo" onBack={back}>
      <div className="lede">
        <h2>Clear this browser?</h2>
        <p>
          This removes accounts, passwords, and uploads you created here. The example farms stay so
          the directory still has someone to browse.
        </p>
      </div>
      <div className="column-footer flush">
        <Button
          onClick={() => {
            resetDemo();
            void navigate('/');
          }}
        >
          Reset demo
        </Button>
        <Button variant="secondary" onClick={back}>
          Cancel
        </Button>
      </div>
    </Screen>
  );
}
