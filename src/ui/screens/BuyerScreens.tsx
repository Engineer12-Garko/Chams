import { useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import {
  BUYER_PRODUCTS,
  BUYER_TYPE_OPTIONS,
  buyerTypeLabel,
  toggleItem,
} from '../../domain/produce';
import { buyerDetailsSchema, fieldErrors } from '../../domain/schemas';
import type { BuyerType } from '../../domain/types';
import { useBackNavigation } from '../../hooks/useBackNavigation';
import { useSession } from '../../hooks/useSession';
import { recommend } from '../../services/catalog-service';
import { Button, buttonClassName } from '../components/Button';
import { Chip, ProgressTrack } from '../components/Chip';
import { Chevron } from '../components/Icons';
import { Screen } from '../components/Screen';
import { FieldError, TextField } from '../components/TextField';
import { focusFirstInvalid } from '../focus';

export function BuyerDetailsScreen() {
  const navigate = useNavigate();
  const back = useBackNavigation('/buyer/home');
  const { ready, account, buyer, saveBuyer } = useSession();
  const [fullName, setFullName] = useState(buyer?.fullName ?? '');
  const [phone, setPhone] = useState(buyer?.phone ?? account?.phone ?? '');
  const [idNumber, setIdNumber] = useState(buyer?.idNumber ?? '');
  const [homeAddress, setHomeAddress] = useState(buyer?.homeAddress ?? '');
  const [shopAddress, setShopAddress] = useState(buyer?.shopAddress ?? '');
  const [buyerType, setBuyerType] = useState<BuyerType | ''>('retail');
  const [products, setProducts] = useState<string[]>(['Tomatoes', 'Rice', 'Eggs']);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const seeded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    if (seeded.current || !account) return;
    seeded.current = true;
    setPhone(buyer?.phone || account.phone);
    if (!buyer) return;
    setFullName(buyer.fullName);
    setIdNumber(buyer.idNumber);
    setHomeAddress(buyer.homeAddress);
    setShopAddress(buyer.shopAddress);
    setBuyerType(buyer.buyerType);
    setProducts(buyer.products);
  }, [account, buyer]);

  if (!ready) return null;
  if (!account || account.role !== 'buyer') return <Navigate to="/login" replace />;

  function onSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    const parsed = buyerDetailsSchema.safeParse({
      fullName,
      phone,
      idNumber,
      homeAddress,
      shopAddress,
      buyerType,
      products,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      focusFirstInvalid(formRef.current);
      return;
    }
    setBusy(true);
    try {
      saveBuyer(parsed.data);
      void navigate('/buyer/home');
    } catch (error) {
      setFormError(error instanceof AppError ? error.message : 'Could not save your account.');
      setBusy(false);
    }
  }

  return (
    <Screen title="Buyer sign up" onBack={back}>
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <ProgressTrack filled={1} label="About you" />
        <div className="lede">
          <h2>Tell us who you are</h2>
          <p>We use this to match you with the right farmers.</p>
        </div>
        <TextField
          label="Full name"
          name="fullName"
          autoComplete="name"
          placeholder="e.g. Chidi Okafor"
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
          label="ID number"
          name="idNumber"
          placeholder="NIN, voter card or passport number"
          value={idNumber}
          error={errors.idNumber}
          onChange={(event) => setIdNumber(event.target.value)}
        />
        <TextField
          label="Home address"
          name="homeAddress"
          placeholder="House number, street, city"
          value={homeAddress}
          error={errors.homeAddress}
          onChange={(event) => setHomeAddress(event.target.value)}
        />
        <TextField
          label="Shop address (if you have one)"
          name="shopAddress"
          placeholder="Shop number, market or street, city"
          value={shopAddress}
          onChange={(event) => setShopAddress(event.target.value)}
        />
        <div className="field">
          <span id="buyer-type-label">What kind of buyer are you?</span>
          <div className="chips" role="group" aria-labelledby="buyer-type-label">
            {BUYER_TYPE_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                pressed={buyerType === option.value}
                onToggle={() => setBuyerType(option.value)}
              />
            ))}
          </div>
          {errors.buyerType ? <p className="error">{errors.buyerType}</p> : null}
        </div>
        <div className="field">
          <span id="products-label">Which products should we recommend?</span>
          <div className="chips" role="group" aria-labelledby="products-label">
            {BUYER_PRODUCTS.map((item) => (
              <Chip
                key={item}
                label={item}
                pressed={products.includes(item)}
                onToggle={() => setProducts((current) => toggleItem(current, item))}
              />
            ))}
          </div>
          {errors.products ? <p className="error">{errors.products}</p> : null}
        </div>
        {formError ? <FieldError>{formError}</FieldError> : null}
        <div className="column-footer flush">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Create buyer account'}
          </Button>
        </div>
      </form>
    </Screen>
  );
}

export function BuyerHomeScreen() {
  const { ready, account, buyer, snapshot, signOut } = useSession();
  if (!ready) return null;
  if (!account || account.role !== 'buyer') return <Navigate to="/login" replace />;
  if (!buyer) return <Navigate to="/buyer/details" replace />;
  const farms = recommend(snapshot, buyer.products);
  const first = buyer.fullName.split(' ')[0] ?? buyer.fullName;
  return (
    <Screen className="buyer-dashboard" title="Home">
      <div className="lede">
        <h2>Hello, {first}</h2>
        <p>
          {buyerTypeLabel(buyer.buyerType)} · picks for {buyer.products.slice(0, 3).join(', ')}
        </p>
      </div>
      <h3 className="section-title">Recommended farmers</h3>
      {farms.length === 0 ? <p className="empty">No farmers match those products yet.</p> : null}
      {farms.map((farm) => (
        <Link key={farm.id} className="list-card" to={`/farmers/${farm.id}`}>
          <span className="mini-badge">{farm.initials}</span>
          <span>
            <h3>{farm.fullName}</h3>
            <p>
              {farm.farmName} · {farm.location}
            </p>
            <p>{farm.produce.join(', ')}</p>
          </span>
          <Chevron />
        </Link>
      ))}
      <div className="column-footer flush">
        <Link className={buttonClassName()} to="/farmers">
          Search all farmers
        </Link>
      </div>
      <div className="tool-row">
        <Link to="/review">Reviewer desk</Link>
        <Link to="/reset-demo">Reset demo</Link>
        <button type="button" className="ghost static" onClick={signOut}>
          Log out
        </button>
      </div>
    </Screen>
  );
}
