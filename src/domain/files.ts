import { AppError } from './errors';
import { sanitizeText } from './sanitize';
import type { MediaRecord } from './types';

const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

/** Five megabytes, matching the document screen copy. */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Previews above this are not written into localStorage. The file name is still kept. */
const MAX_PREVIEW_BYTES = 400 * 1024;

const MAX_VIDEO_SECONDS = 60;

export type UploadKind = 'document' | 'photo' | 'video';

function allowed(kind: UploadKind, mediaType: string): boolean {
  if (kind === 'document') return DOCUMENT_TYPES.has(mediaType);
  if (kind === 'photo') return PHOTO_TYPES.has(mediaType);
  return VIDEO_TYPES.has(mediaType);
}

function typeMessage(kind: UploadKind): string {
  if (kind === 'document') return 'Use a PDF, JPG, or PNG.';
  if (kind === 'photo') return 'Use a JPG, PNG, or WebP photo.';
  return 'Use an MP4 or WebM video.';
}

/**
 * Check type and size before any preview is created.
 * `toMediaRecord` also checks video length, which needs a DOM element.
 */
export function assertFileAllowed(file: File, kind: UploadKind): void {
  if (!allowed(kind, file.type)) {
    throw new AppError(typeMessage(kind));
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new AppError('That file is larger than 5 MB.');
  }
  if (file.size <= 0) {
    throw new AppError('That file is empty.');
  }
}

export function assertVideoLength(seconds: number): void {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    throw new AppError('Could not read the length of that video.');
  }
  if (seconds > MAX_VIDEO_SECONDS) {
    throw new AppError('Videos can be up to 60 seconds.');
  }
}

export function readPreview(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/') || file.size > MAX_PREVIEW_BYTES) {
    return Promise.resolve(undefined);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === 'string' ? reader.result : undefined);
    };
    reader.onerror = () => {
      reject(new AppError('Could not read that file.'));
    };
    reader.readAsDataURL(file);
  });
}

export function videoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const duration = video.duration;
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AppError('Could not read that video.'));
    };
    video.src = url;
  });
}

/** Drop directories and control characters so a chosen name cannot impersonate a path. */
export function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? '';
  const clean = sanitizeText(base, 120);
  return clean.length > 0 ? clean : 'upload';
}

export async function toMediaRecord(file: File, kind: UploadKind): Promise<MediaRecord> {
  assertFileAllowed(file, kind);
  const previewUrl = await readPreview(file);
  const record: MediaRecord = {
    fileName: safeFileName(file.name),
    mediaType: file.type,
    byteSize: file.size,
  };
  if (previewUrl) record.previewUrl = previewUrl;
  if (kind === 'video') {
    const durationSeconds = await videoDuration(file);
    assertVideoLength(durationSeconds);
    record.durationSeconds = Math.round(durationSeconds);
  }
  return record;
}
