import { Link } from 'react-router-dom';

import { Chevron, Mark } from '../components/Icons';

export function WelcomeScreen() {
  return (
    <main id="main" className="column welcome-page" data-testid="app-column" tabIndex={-1}>
      <section className="hero" aria-label="Charms">
        <div className="status light" aria-hidden="true">
          9:41
        </div>
        <svg
          className="hero-lines"
          viewBox="0 0 412 150"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 24H412" stroke="#2e7a4f" strokeWidth="16" opacity="0.55" />
          <path d="M0 58H412" stroke="#2e7a4f" strokeWidth="16" opacity="0.4" />
          <path d="M0 92H412" stroke="#2e7a4f" strokeWidth="16" opacity="0.3" />
          <path d="M0 126H412" stroke="#2e7a4f" strokeWidth="16" opacity="0.22" />
        </svg>
        <div className="sun" aria-hidden="true" />
        <div className="brand">
          <Mark />
          <strong>Charms</strong>
        </div>
      </section>
      <div className="welcome-rest">
        <div className="welcome-copy">
          <h1>
            Fresh from the farm,
            <br />
            straight to your shop.
          </h1>
          <p>Verified farmers and trusted buyers in one place.</p>
        </div>
        <div className="role-list">
          <Link className="role-card" to="/signup" state={{ role: 'farmer' }}>
            <span className="badge" aria-hidden="true">
              F
            </span>
            <span>
              <h2>I am a farmer</h2>
              <p>Sell produce and show your farm</p>
            </span>
            <Chevron />
          </Link>
          <Link className="role-card" to="/signup" state={{ role: 'buyer' }}>
            <span className="badge" aria-hidden="true">
              B
            </span>
            <span>
              <h2>I am a buyer</h2>
              <p>Find farmers and get product picks</p>
            </span>
            <Chevron />
          </Link>
        </div>
      </div>
      <div className="column-footer">
        <p className="text-link">
          <Link to="/farmers">Browse farmers</Link>
        </p>
        <p className="text-link">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
