import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  assertFileAllowed,
  assertVideoLength,
  readPreview,
  safeFileName,
  toMediaRecord,
  videoDuration,
} from './files';

function mockVideo(duration: number, outcome: 'loaded' | 'error'): void {
  // videoDuration creates a <video> through the DOM. This is the seam the test replaces.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  const original = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    if (tag !== 'video') return original(tag);
    const element = {
      preload: '',
      duration,
      onloadedmetadata: null as ((event: Event) => void) | null,
      onerror: null as ((event: Event) => void) | null,
      set src(_value: string) {
        queueMicrotask(() => {
          if (outcome === 'loaded') element.onloadedmetadata?.(new Event('loadedmetadata'));
          else element.onerror?.(new Event('error'));
        });
      },
    };
    return element as unknown as HTMLVideoElement;
  });
}

describe('file checks', () => {
  it('rejects the wrong type, an empty file, and a file over 5 MB', () => {
    expect(() =>
      assertFileAllowed(new File(['x'], 'a.gif', { type: 'image/gif' }), 'photo'),
    ).toThrow(/JPG, PNG, or WebP/);
    expect(() =>
      assertFileAllowed(new File(['x'], 'a.txt', { type: 'text/plain' }), 'video'),
    ).toThrow(/MP4 or WebM/);
    expect(() =>
      assertFileAllowed(new File([], 'empty.pdf', { type: 'application/pdf' }), 'document'),
    ).toThrow(/empty/);
    const huge = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.jpg', { type: 'image/jpeg' });
    expect(() => assertFileAllowed(huge, 'photo')).toThrow(/5 MB/);
  });

  it('accepts a short video length and rejects a long or unreadable one', () => {
    expect(() => assertVideoLength(60)).not.toThrow();
    expect(() => assertVideoLength(61)).toThrow(/60 seconds/);
    expect(() => assertVideoLength(Number.NaN)).toThrow(/length/);
    expect(() => assertVideoLength(0)).toThrow(/length/);
  });

  it('keeps only the file name, not a path or control characters', () => {
    expect(safeFileName('../secret\u0000.pdf')).toBe('secret.pdf');
    expect(safeFileName('folder\\notes.jpg')).toBe('notes.jpg');
    expect(safeFileName('///')).toBe('upload');
  });

  it('skips a preview for documents and oversized images', async () => {
    const pdf = new File(['%PDF'], 'id.pdf', { type: 'application/pdf' });
    await expect(readPreview(pdf)).resolves.toBeUndefined();
    const big = new File([new Uint8Array(400 * 1024 + 1)], 'big.jpg', { type: 'image/jpeg' });
    await expect(readPreview(big)).resolves.toBeUndefined();
  });

  it('reads a small image preview and records a video length', async () => {
    vi.stubGlobal(
      'FileReader',
      class {
        result: string | ArrayBuffer | null = 'data:image/jpeg;base64,aa';
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        readAsDataURL(): void {
          this.onload?.();
        }
      },
    );
    const photo = new File([new Uint8Array(20)], 'field.jpg', { type: 'image/jpeg' });
    const saved = await toMediaRecord(photo, 'photo');
    expect(saved.previewUrl).toBe('data:image/jpeg;base64,aa');
    expect(saved.fileName).toBe('field.jpg');

    mockVideo(12.4, 'loaded');
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:video');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const clip = new File([new Uint8Array(8)], 'tour.mp4', { type: 'video/mp4' });
    const video = await toMediaRecord(clip, 'video');
    expect(video.durationSeconds).toBe(12);
    expect(video.previewUrl).toBeUndefined();
  });

  it('surfaces a reader failure and a video the browser cannot open', async () => {
    vi.stubGlobal(
      'FileReader',
      class {
        result: string | null = null;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        readAsDataURL(): void {
          this.onerror?.();
        }
      },
    );
    const photo = new File([new Uint8Array(8)], 'field.jpg', { type: 'image/jpeg' });
    await expect(readPreview(photo)).rejects.toThrow(/Could not read that file/);

    mockVideo(0, 'error');
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:bad');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    await expect(videoDuration(new File(['x'], 'bad.mp4', { type: 'video/mp4' }))).rejects.toThrow(
      /Could not read that video/,
    );
  });

  it('rejects a video longer than a minute after the browser reports its length', async () => {
    mockVideo(90, 'loaded');
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:long');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const clip = new File([new Uint8Array(8)], 'long.mp4', { type: 'video/mp4' });
    await expect(toMediaRecord(clip, 'video')).rejects.toThrow(/60 seconds/);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});
