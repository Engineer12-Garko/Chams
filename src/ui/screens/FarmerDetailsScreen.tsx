import { useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { FARMER_PRODUCE, toggleItem } from '../../domain/produce';
import { farmerDetailsSchema, fieldErrors } from '../../domain/schemas';
import { sanitizeText } from '../../domain/sanitize';
import { useBackNavigation } from '../../hooks/useBackNavigation';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Chip, ProgressTrack } from '../components/Chip';
import { Screen } from '../components/Screen';
import { FieldError, TextField } from '../components/TextField';
import { focusFirstInvalid } from '../focus';

export function FarmerDetailsScreen() {
  const navigate = useNavigate();
  const back = useBackNavigation('/farmer/home');
  const { ready, account, farmer, saveFarmer } = useSession();
  const [fullName, setFullName] = useState(farmer?.fullName ?? '');
  const [phone, setPhone] = useState(farmer?.phone ?? account?.phone ?? '');
  const [email, setEmail] = useState(farmer?.email ?? '');
  const [farmName, setFarmName] = useState(farmer?.farmName ?? '');
  const [location, setLocation] = useState(farmer?.location ?? '');
  const [about, setAbout] = useState(farmer?.about ?? '');
  const [produce, setProduce] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [custom, setCustom] = useState('');
  const [adding, setAdding] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const seeded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    if (seeded.current || !account) return;
    seeded.current = true;
    if (!farmer) {
      setPhone(account.phone);
      setProduce(['Tomatoes', 'Pepper']);
      return;
    }
    setFullName(farmer.fullName);
    setPhone(farmer.phone);
    setEmail(farmer.email);
    setFarmName(farmer.farmName);
    setLocation(farmer.location === 'Nigeria' ? '' : farmer.location);
    setAbout(farmer.about);
    setNote(farmer.note);
    setProduce(farmer.produce);
  }, [account, farmer]);

  if (!ready) return null;
  if (!account || account.role !== 'farmer') return <Navigate to="/login" replace />;
  if (farmer && (farmer.status === 'in_review' || farmer.status === 'verified')) {
    return <Navigate to="/farmer/home" replace />;
  }

  const extras = produce.filter((item) => !(FARMER_PRODUCE as readonly string[]).includes(item));

  function onSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    const parsed = farmerDetailsSchema.safeParse({
      fullName,
      phone,
      email,
      farmName,
      location,
      about,
      produce,
      note,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      focusFirstInvalid(formRef.current);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      saveFarmer(parsed.data);
      void navigate('/farmer/documents');
    } catch (error) {
      setFormError(error instanceof AppError ? error.message : 'Could not save your farm.');
      setBusy(false);
    }
  }

  return (
    <Screen title="Farmer sign up" onBack={back}>
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <ProgressTrack filled={1} label="Step 1 of 3, your details" />
        <div className="lede">
          <h2>Tell us about you and your farm</h2>
          <p>Buyers see this on your profile.</p>
        </div>
        <TextField
          label="Full name"
          name="fullName"
          autoComplete="name"
          placeholder="e.g. Amina Yusuf"
          value={fullName}
          error={errors.fullName}
          onChange={(event) => setFullName(event.target.value)}
        />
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
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@email.com"
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Farm name"
          name="farmName"
          placeholder="e.g. Yusuf Family Farm"
          value={farmName}
          error={errors.farmName}
          onChange={(event) => setFarmName(event.target.value)}
        />
        <TextField
          label="Farm address"
          name="location"
          autoComplete="street-address"
          placeholder="Town, LGA, state — or full farm address"
          value={location}
          error={errors.location}
          hint="Buyers use this to find farms near them."
          onChange={(event) => setLocation(event.target.value)}
        />
        <TextField
          multiline
          label="About your farm"
          name="about"
          maxLength={300}
          placeholder="Describe your farm and what you grow or raise. This shows under your name on your profile."
          value={about}
          error={errors.about}
          hint="Keep it under 300 characters."
          onChange={(event) => setAbout(event.target.value)}
        />
        <div className="field">
          <span id="produce-label">What do you produce?</span>
          <div className="chips" role="group" aria-labelledby="produce-label">
            {FARMER_PRODUCE.map((item) => (
              <Chip
                key={item}
                label={item}
                pressed={produce.includes(item)}
                onToggle={() => setProduce((current) => toggleItem(current, item))}
              />
            ))}
            {extras.map((item) => (
              <Chip
                key={item}
                label={item}
                pressed
                onToggle={() => setProduce((current) => toggleItem(current, item))}
              />
            ))}
            <button type="button" className="chip" onClick={() => setAdding(true)}>
              + Add
            </button>
          </div>
          {adding ? (
            <div className="inline-add">
              <input
                aria-label="Custom product"
                value={custom}
                maxLength={30}
                onChange={(event) => setCustom(event.target.value)}
              />
              <button
                type="button"
                onClick={() => {
                  const name = sanitizeText(custom, 30);
                  if (name.length >= 2) setProduce((current) => toggleItem(current, name));
                  setCustom('');
                  setAdding(false);
                }}
              >
                Add
              </button>
            </div>
          ) : null}
          {errors.produce ? <p className="error">{errors.produce}</p> : null}
        </div>
        <TextField
          multiline
          label="Note to us (optional)"
          name="note"
          placeholder="Anything else you want us to know"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Continue'}
          </Button>
        </div>
      </form>
    </Screen>
  );
}
