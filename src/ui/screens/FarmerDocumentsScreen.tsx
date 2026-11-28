import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { AppError } from '../../domain/errors';
import { toMediaRecord } from '../../domain/files';
import { DOCUMENT_SLOTS } from '../../domain/produce';
import type { DocumentRecord, DocumentSlot, MediaRecord } from '../../domain/types';
import { useSession } from '../../hooks/useSession';
import { Button } from '../components/Button';
import { ProgressTrack } from '../components/Chip';
import { PlayIcon, PlusIcon } from '../components/Icons';
import { Screen } from '../components/Screen';
import { FieldError } from '../components/TextField';

export function FarmerDocumentsScreen() {
  const navigate = useNavigate();
  const { ready, account, farmer, submitDocuments } = useSession();
  const [documents, setDocuments] = useState<DocumentRecord[]>(farmer?.documents ?? []);
  const [photos, setPhotos] = useState<MediaRecord[]>(farmer?.photos ?? []);
  const [video, setVideo] = useState<MediaRecord | undefined>(farmer?.video);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const leaving = useRef(false);

  useLayoutEffect(() => {
    if (!farmer) return;
    setDocuments((current) => (current.length > 0 ? current : farmer.documents));
    setPhotos((current) => (current.length > 0 ? current : farmer.photos));
    setVideo((current) => current ?? farmer.video);
  }, [farmer]);

  if (!ready) return null;
  if (!account || account.role !== 'farmer') return <Navigate to="/login" replace />;
  if (!farmer) return <Navigate to="/farmer/details" replace />;
  if (!leaving.current && (farmer.status === 'in_review' || farmer.status === 'verified')) {
    return <Navigate to="/farmer/home" replace />;
  }

  async function onDocument(
    slot: DocumentSlot,
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const media = await toMediaRecord(file, 'document');
      const record: DocumentRecord = {
        slot,
        fileName: media.fileName,
        mediaType: media.mediaType,
        byteSize: media.byteSize,
      };
      setDocuments((current) => [...current.filter((item) => item.slot !== slot), record]);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.message : 'Could not read that file.');
    }
  }

  async function onPhoto(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (photos.length >= 3) {
      setError('You can add up to 3 photos.');
      return;
    }
    try {
      const media = await toMediaRecord(file, 'photo');
      setPhotos((current) => [...current, media].slice(0, 3));
      setError(null);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.message : 'Could not read that photo.');
    }
  }

  async function onVideo(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setVideo(await toMediaRecord(file, 'video'));
      setError(null);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.message : 'Could not read that video.');
    }
  }

  function submit(): void {
    setBusy(true);
    leaving.current = true;
    try {
      submitDocuments(video ? { documents, photos, video } : { documents, photos });
      void navigate('/farmer/submitted');
    } catch (caught) {
      leaving.current = false;
      setError(caught instanceof AppError ? caught.message : 'Could not submit your farm.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Verify your farm" onBack={() => navigate('/farmer/details')}>
      <ProgressTrack filled={2} label="Step 2 of 3, your documents" />
      <div className="lede">
        <h2>Upload your documents</h2>
        <p>Add 4 to 5 documents. PDF or JPG, up to 5 MB each.</p>
      </div>
      {DOCUMENT_SLOTS.map((slot) => {
        const file = documents.find((item) => item.slot === slot.id);
        const inputId = `file-${slot.id}`;
        return (
          <div key={slot.id}>
            <button
              type="button"
              className={file ? 'doc ready' : 'doc'}
              onClick={() => document.getElementById(inputId)?.click()}
            >
              <span className="doc-icon" aria-hidden="true">
                {file ? '✓' : <PlusIcon />}
              </span>
              <span>
                <strong>{slot.title}</strong>
                <small>{file ? file.fileName : slot.hint}</small>
              </span>
              <span className={slot.required ? 'tag' : 'tag optional'}>
                {slot.required ? 'Required' : 'Optional'}
              </span>
            </button>
            <input
              id={inputId}
              className="sr"
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              aria-label={slot.title}
              onChange={(event) => void onDocument(slot.id, event)}
            />
          </div>
        );
      })}
      <h3 className="section-title">Proof of farm</h3>
      <p>Show buyers where your food comes from.</p>
      <div className="photos">
        {photos.map((photo) => (
          <div key={photo.fileName} className="photo filled">
            {photo.previewUrl ? <img src={photo.previewUrl} alt="" /> : <span>Farm photo</span>}
          </div>
        ))}
        {photos.length < 3 ? (
          <button
            type="button"
            className="photo"
            onClick={() => document.getElementById('farm-photo')?.click()}
          >
            <PlusIcon />
            <span className="sr">Add a farm photo</span>
          </button>
        ) : null}
      </div>
      <input
        id="farm-photo"
        className="sr"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Farm photo"
        onChange={(event) => void onPhoto(event)}
      />
      <p className="hint">Photos ({photos.length} of 3 added)</p>
      <button
        type="button"
        className="video-row"
        onClick={() => document.getElementById('farm-video')?.click()}
      >
        <span className="video-mark">
          <PlayIcon />
        </span>
        <span>
          <strong>{video ? video.fileName : 'Add a farm video'}</strong>
          <small>
            {video?.durationSeconds
              ? `0:${String(video.durationSeconds).padStart(2, '0')}`
              : 'Up to 60 seconds'}
          </small>
        </span>
      </button>
      <input
        id="farm-video"
        className="sr"
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        aria-label="Farm video"
        onChange={(event) => void onVideo(event)}
      />
      {error ? <FieldError>{error}</FieldError> : null}
      <div className="column-footer" style={{ paddingInline: 0 }}>
        <Button onClick={submit} disabled={busy}>
          {busy ? 'Submitting…' : 'Submit for review'}
        </Button>
      </div>
    </Screen>
  );
}
