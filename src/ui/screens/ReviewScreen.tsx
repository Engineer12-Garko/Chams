import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { statusLabel } from '../../domain/verification';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { FieldError } from '../components/TextField';

export function ReviewScreen() {
  const navigate = useNavigate();
  const { snapshot, review } = useSession();
  const [reason, setReason] = useState(
    'The land document is hard to read. Please upload a clearer photo.',
  );
  const [error, setError] = useState<string | null>(null);
  const queue = snapshot.farmers.filter(
    (farmer) => farmer.status === 'in_review' || farmer.status === 'rejected',
  );

  return (
    <Screen title="Reviewer desk" onBack={() => navigate(-1)}>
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
          <p className="text-link" style={{ textAlign: 'left' }}>
            <Link to={`/farmers/demo:${farmer.accountId}`}>Open profile</Link>
          </p>
          {farmer.status === 'in_review' ? (
            <div className="stack" style={{ marginTop: 12, gap: 8 }}>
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
                <textarea value={reason} onChange={(event) => setReason(event.target.value)} />
              </label>
              <Button
                variant="secondary"
                onClick={() => {
                  try {
                    review(farmer.accountId, 'rejected', reason);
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
