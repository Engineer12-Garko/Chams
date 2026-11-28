import { Link, Navigate } from 'react-router-dom';

import { CheckIcon } from '../components/Icons';
import { Screen } from '../components/Screen';
import { statusLabel } from '../../domain/verification';
import { useSession } from '../../hooks/useSession';
import { buttonClassName } from '../components/Button';

export function SubmittedScreen() {
  const { ready, account, farmer } = useSession();
  if (!ready) return null;
  if (!account || account.role !== 'farmer' || !farmer) return <Navigate to="/login" replace />;
  const count = farmer.documents.length;
  return (
    <Screen className="submitted-screen">
      <div className="success-mark" aria-hidden="true">
        <span>
          <CheckIcon />
        </span>
      </div>
      <div className="center-copy">
        <h2>Documents submitted</h2>
        <p>We are checking your farm details.</p>
        <p>This usually takes 1 to 2 working days.</p>
      </div>
      <ol className="timeline">
        <li className="step">
          <span className="dot" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong>Details saved</strong>
            <small>Name, contact and farm description</small>
          </span>
        </li>
        <li className="step">
          <span className="dot" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong>Documents uploaded</strong>
            <small>
              {count} document{count === 1 ? '' : 's'} and farm media
            </small>
          </span>
        </li>
        <li className="step current">
          <span className="dot" aria-hidden="true">
            •
          </span>
          <span>
            <strong>Review in progress</strong>
            <small>Our team is checking your proof of farm</small>
          </span>
        </li>
        <li className="step todo">
          <span className="dot" aria-hidden="true" />
          <span>
            <strong>Profile goes live</strong>
            <small>Buyers can find and contact you</small>
          </span>
        </li>
      </ol>
      <p className="note">We will text you when your profile is approved.</p>
      <div className="column-footer flush">
        <Link className={buttonClassName()} to={`/farmers/demo:${account.id}`}>
          Preview my profile
        </Link>
        <Link className={buttonClassName('secondary')} to="/farmer/home">
          Back to home
        </Link>
      </div>
    </Screen>
  );
}

export function FarmerHomeScreen() {
  const { ready, account, farmer, signOut } = useSession();
  if (!ready) return null;
  if (!account || account.role !== 'farmer') return <Navigate to="/login" replace />;
  if (!farmer) return <Navigate to="/farmer/details" replace />;
  const first = farmer.fullName.split(' ')[0] ?? farmer.fullName;
  return (
    <Screen className="farmer-dashboard" title="Home">
      <div className="lede">
        <h2>Hello, {first}</h2>
        <p>{farmer.farmName}</p>
      </div>
      <div className="home-status">
        <strong>{statusLabel(farmer.status)}</strong>
        <p>
          {farmer.status === 'rejected'
            ? farmer.rejectionReason ||
              'The reviewer needs a change before buyers can see your farm.'
            : farmer.status === 'verified'
              ? 'Buyers can find your farm and contact you.'
              : 'We will text you when your profile is approved. This usually takes 1 to 2 working days.'}
        </p>
      </div>
      <div className="chips" aria-label="What you sell">
        {farmer.produce.map((item) => (
          <span key={item} className="chip selected">
            {item}
          </span>
        ))}
      </div>
      <div className="column-footer flush">
        <Link className={buttonClassName()} to={`/farmers/demo:${account.id}`}>
          Preview my profile
        </Link>
        {farmer.status === 'documents' || farmer.status === 'rejected' ? (
          <Link className={buttonClassName('secondary')} to="/farmer/documents">
            Update documents
          </Link>
        ) : null}
        <Link className={buttonClassName('secondary')} to="/farmers">
          Browse farmers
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
