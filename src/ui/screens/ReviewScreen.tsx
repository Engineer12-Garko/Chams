import { useState } from 'react';
import { Link } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { statusLabel } from '../../domain/verification';
import { useBackNavigation } from '../../hooks/useBackNavigation';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError } from '../components/TextField';

const DEFAULT_REASON = 'The land document is hard to read. Please upload a clearer photo.';

export function ReviewScreen() {
  const back = useBackNavigation('/');
  const { snapshot, review } = useSession();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const queue = snapshot.farmers.filter(
    (farmer) => farmer.status === 'in_review' || farmer.status === 'rejected',
  );

  function reasonFor(accountId: string): string {
    return reasons[accountId] ?? DEFAULT_REASON;
  }

  return (
    <Screen className="review-screen" title="Reviewer desk" onBack={back}>
      <div className="lede">
        <h2>Farms waiting</h2>
        <p>
          This desk is open in the demo. A real deployment would require a staff login. See the
          security notes in the SRS.
        </p>
      </div>
      {queue.length === 0 ? <p className="empty">No farms are waiting for review.</p> : null}
      {queue.map((farmer) => (
        <article key={farmer.accountId} className="home-status">
          <strong>{farmer.fullName}</strong>
          <p>
            {farmer.farmName} · {statusLabel(farmer.status)}
          </p>
          <p>{farmer.produce.join(', ')}</p>
          <p>
            {farmer.documents.length} document{farmer.documents.length === 1 ? '' : 's'},{' '}
            {farmer.photos.length} photo{farmer.photos.length === 1 ? '' : 's'}
          </p>
          <p className="text-link left">
            <Link to={`/farmers/demo:${farmer.accountId}`}>Open profile</Link>
          </p>
          {farmer.status === 'in_review' ? (
            <div className="stack review-actions">
              <Button
                onClick={() => {
                  try {
                    review(farmer.accountId, 'verified', '');
                    setError(null);
                  } catch (caught) {
                    setError(caught instanceof AppError ? caught.message : 'Could not approve.');
                  }
                }}
              >
                Approve
              </Button>
              <label className="field">
                <span>Reason if you reject</span>
                <textarea
                  value={reasonFor(farmer.accountId)}
                  onChange={(event) =>
                    setReasons((current) => ({
                      ...current,
                      [farmer.accountId]: event.target.value,
                    }))
                  }
                />
              </label>
              <Button
                variant="secondary"
                onClick={() => {
                  try {
                    review(farmer.accountId, 'rejected', reasonFor(farmer.accountId));
                    setError(null);
                  } catch (caught) {
                    setError(caught instanceof AppError ? caught.message : 'Could not reject.');
                  }
                }}
              >
                Reject
              </Button>
            </div>
          ) : (
            <p className="hint">{farmer.rejectionReason}</p>
          )}
        </article>
      ))}
      {error ? <FieldError>{error}</FieldError> : null}
    </Screen>
  );
}
