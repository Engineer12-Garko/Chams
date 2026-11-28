import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { contactLinks, formatPhone } from '../../domain/phone';
import { sanitizeText } from '../../domain/sanitize';
import { statusLabel } from '../../domain/verification';
import { useSession } from '../../hooks/useSession';
import { searchFarmers, viewProfile } from '../../services/catalog-service';
import { Button } from '../components/Button';
import { BackIcon, Chevron, PlayIcon } from '../components/Icons';
import { Screen } from '../components/Screen';

export function DirectoryScreen() {
  const navigate = useNavigate();
  const { snapshot } = useSession();
  const [query, setQuery] = useState('');
  const farms = useMemo(() => searchFarmers(snapshot, query), [query, snapshot]);
  return (
    <Screen className="directory-screen" title="Farmers" onBack={() => navigate(-1)}>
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
  const navigate = useNavigate();
  const { id } = useParams();
  const { snapshot } = useSession();
  const profile = id ? viewProfile(snapshot, id) : undefined;
  if (!profile) {
    return (
      <Screen title="Farmer" onBack={() => navigate('/farmers')}>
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
    <main id="main" className="column profile-page" data-testid="app-column">
      <header className="profile-head">
        <div className="status light" aria-hidden="true">
          9:41
        </div>
        <div className="topbar">
          <button
            type="button"
            className="icon-button light"
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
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
          <Link to={`/farmers/${profile.id}/contact`}>
            <Button>Contact farmer</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}

export function ContactScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { snapshot } = useSession();
  const profile = id ? viewProfile(snapshot, id) : undefined;
  const [copied, setCopied] = useState(false);
  if (!profile) {
    return (
      <Screen title="Contact" onBack={() => navigate('/farmers')}>
        <p className="empty">That farmer is not available to contact.</p>
      </Screen>
    );
  }
  const message = sanitizeText(
    `Hello ${profile.fullName}, I found ${profile.farmName} on Charms and I would like to ask about your ${profile.produce[0] ?? 'produce'}.`,
    300,
  );
  const links = contactLinks(profile.phone, message);
  return (
    <Screen className="contact-screen" title="Contact farmer" onBack={() => navigate(-1)}>
      <div className="lede">
        <h2>{profile.fullName}</h2>
        <p>
          {profile.farmName} · {formatPhone(profile.phone)}
        </p>
      </div>
      <p className="home-status">{message}</p>
      <div className="column-footer flush">
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer">
          <Button>WhatsApp</Button>
        </a>
        <a href={links.tel}>
          <Button variant="secondary">Call</Button>
        </a>
        <Button
          variant="secondary"
          onClick={() => {
            const clipboard = navigator.clipboard;
            void clipboard.writeText(message).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          {copied ? 'Copied' : 'Copy message'}
        </Button>
      </div>
    </Screen>
  );
}
