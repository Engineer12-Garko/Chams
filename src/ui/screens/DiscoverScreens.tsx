import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { FARMER_PRODUCE } from '../../domain/produce';
import { allowsOutboundContact, contactLinks, formatPhone } from '../../domain/phone';
import { sanitizeText } from '../../domain/sanitize';
import { statusLabel } from '../../domain/verification';
import { useBackNavigation } from '../../hooks/useBackNavigation';
import { useSession } from '../../hooks/useSession';
import { searchFarmers, viewProfile } from '../../services/catalog-service';
import { Button, buttonClassName } from '../components/Button';
import { Chip } from '../components/Chip';
import { BackIcon, Chevron, PlayIcon } from '../components/Icons';
import { Screen } from '../components/Screen';

export function DirectoryScreen() {
  const back = useBackNavigation('/');
  const { snapshot } = useSession();
  const [query, setQuery] = useState('');
  const [crop, setCrop] = useState<string | null>(null);
  const farms = useMemo(() => {
    const searched = searchFarmers(snapshot, query);
    if (!crop) return searched;
    const needle = crop.toLowerCase();
    return searched.filter((farm) => farm.produce.some((item) => item.toLowerCase() === needle));
  }, [crop, query, snapshot]);
  return (
    <Screen className="directory-screen" title="Farmers" onBack={back}>
      <div className="lede">
        <h2>Find a farmer</h2>
        <p>Search by name, town, or what they sell.</p>
      </div>
      <div className="search">
        <input
          aria-label="Search farmers"
          placeholder="Katsina, tomatoes, Billy…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="chips" role="group" aria-label="Filter by crop">
        {FARMER_PRODUCE.map((item) => (
          <Chip
            key={item}
            label={item}
            pressed={crop === item}
            onToggle={() => setCrop((current) => (current === item ? null : item))}
          />
        ))}
      </div>
      {farms.length === 0 ? (
        <p className="empty">No farmers match that search. Try a crop or a state.</p>
      ) : null}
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
    </Screen>
  );
}

export function ProfileScreen() {
  const back = useBackNavigation('/farmers');
  const { id } = useParams();
  const { snapshot } = useSession();
  const profile = id ? viewProfile(snapshot, id) : undefined;
  if (!profile) {
    return (
      <Screen title="Farmer" onBack={back}>
        <div className="lede">
          <h2>That farm is not listed</h2>
          <p>It may still be in review, or the link is out of date.</p>
        </div>
        <p className="text-link">
          <Link to="/farmers">Back to farmers</Link>
        </p>
      </Screen>
    );
  }
  const verified = profile.status === 'verified';
  const tiles = profile.photos.length > 0 ? profile.photos : ['', '', ''];
  return (
    <main id="main" className="column profile-page" data-testid="app-column" tabIndex={-1}>
      <header className="profile-head">
        <div className="status light" aria-hidden="true">
          9:41
        </div>
        <div className="topbar">
          <button type="button" className="icon-button light" onClick={back} aria-label="Back">
            <BackIcon />
          </button>
          <span />
          <span />
        </div>
        <div className="avatar" aria-hidden="true">
          {profile.initials}
        </div>
        <h2>{profile.fullName}</h2>
        <span
          className={verified ? 'pill' : profile.status === 'rejected' ? 'pill bad' : 'pill wait'}
        >
          {profile.status === 'verified' ? 'Verified farmer' : statusLabel(profile.status)}
        </span>
      </header>
      <div className="column-body profile-body">
        <h3>{profile.farmName}</h3>
        <p className="about">{profile.location}</p>
        <p className="about">{profile.about}</p>
        {profile.rejectionReason ? <p className="banner">{profile.rejectionReason}</p> : null}
        <h3>What I sell</h3>
        <div className="chips">
          {profile.produce.map((item) => (
            <span key={item} className="chip selected">
              {item}
            </span>
          ))}
        </div>
        <h3>My farm</h3>
        <div className="photos">
          {tiles.slice(0, 3).map((src, index) => (
            <div key={`${src}-${index}`} className="photo filled">
              {src ? (
                <img src={src} alt={`${profile.farmName}, ${index + 1}`} />
              ) : (
                <span>Farm photo</span>
              )}
            </div>
          ))}
        </div>
        <div className="video-row not-interactive">
          <span className="video-mark">
            <PlayIcon />
          </span>
          <span>
            <strong>Farm tour video</strong>
            <small>{profile.videoLabel ?? 'No video yet'}</small>
          </span>
        </div>
        <h3>Documents checked</h3>
        {profile.documents.length === 0 ? <p className="hint">No documents recorded yet.</p> : null}
        {profile.documents.map((document) => (
          <p key={document} className="checked">
            <i aria-hidden="true">✓</i>
            {document}
          </p>
        ))}
        <div className="column-footer flush">
          <Link className={buttonClassName()} to={`/farmers/${profile.id}/contact`}>
            Contact farmer
          </Link>
        </div>
      </div>
    </main>
  );
}

export function ContactScreen() {
  const back = useBackNavigation('/farmers');
  const { id } = useParams();
  const { snapshot } = useSession();
  const profile = id ? viewProfile(snapshot, id) : undefined;
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  if (!profile) {
    return (
      <Screen title="Contact" onBack={back}>
        <p className="empty">That farmer is not available to contact.</p>
      </Screen>
    );
  }
  const message = sanitizeText(
    `Hello ${profile.fullName}, I found ${profile.farmName} on Charms and I would like to ask about your ${profile.produce[0] ?? 'produce'}.`,
    300,
  );
  const live = allowsOutboundContact(profile.source);
  const links = live ? contactLinks(profile.phone, message) : null;
  return (
    <Screen className="contact-screen" title="Contact farmer" onBack={back}>
      <div className="lede">
        <h2>{profile.fullName}</h2>
        <p>
          {profile.farmName} · {formatPhone(profile.phone)}
        </p>
      </div>
      {!live ? (
        <p className="banner" role="status">
          Demo only. This number is fictional. Charms will not open WhatsApp or dial from a seeded
          farm.
        </p>
      ) : null}
      <p className="home-status">{message}</p>
      {copyError ? (
        <p className="form-error" role="alert">
          {copyError}
        </p>
      ) : null}
      <div className="column-footer flush">
        {links ? (
          <>
            <a
              className={buttonClassName()}
              href={links.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            <a className={buttonClassName('secondary')} href={links.tel}>
              Call
            </a>
          </>
        ) : (
          <>
            <Button disabled>WhatsApp (demo only)</Button>
            <Button variant="secondary" disabled>
              Call (demo only)
            </Button>
          </>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            void navigator.clipboard.writeText(message).then(
              () => {
                setCopied(true);
                setCopyError(null);
              },
              () => {
                setCopied(false);
                setCopyError('Could not copy the message. Select it and copy manually.');
              },
            );
          }}
        >
          {copied ? 'Copied' : 'Copy message'}
        </Button>
      </div>
    </Screen>
  );
}
