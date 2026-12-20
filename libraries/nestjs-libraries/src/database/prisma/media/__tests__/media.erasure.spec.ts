// Added by PrimusPost, 2026-12-21: physical media erasure tests (§A #90). See NOTICE.md.
import { describe, it, expect, vi } from 'vitest';
import { eraseMediaPhysically, type ErasableMedia } from '../media.erasure';

const STORED = 'https://postiz.example/uploads/2026/12/21/a1b2.png';
const THUMB = 'https://postiz.example/uploads/2026/12/21/a1b2-thumb.jpg';

function setup(media: ErasableMedia | null) {
  const storage = {
    removeFile: vi.fn(async (_url: string) => undefined),
    isStoredUrl: (url: string) => url.startsWith('https://postiz.example/uploads/'),
  };
  const store = {
    getMediaForErasure: vi.fn(async () => media),
    eraseMedia: vi.fn(async () => undefined),
  };
  return { storage, store };
}

describe('physical media erasure (§A #90)', () => {
  it('removes the file and its thumbnail, then the row', async () => {
    const { storage, store } = setup({ path: STORED, thumbnail: THUMB });

    const result = await eraseMediaPhysically(storage, store, 'org-1', 'm-1');

    expect(result).toEqual({ physicallyDeleted: true });
    expect(storage.removeFile.mock.calls.map((c) => c[0])).toEqual([STORED, THUMB]);
    expect(store.getMediaForErasure).toHaveBeenCalledWith('org-1', 'm-1');
    expect(store.eraseMedia).toHaveBeenCalledWith('org-1', 'm-1');
  });

  it('answers the same for an id already erased, touching nothing', async () => {
    const { storage, store } = setup(null);

    await expect(eraseMediaPhysically(storage, store, 'org-1', 'gone')).resolves.toEqual({
      physicallyDeleted: true,
    });
    expect(storage.removeFile).not.toHaveBeenCalled();
    expect(store.eraseMedia).not.toHaveBeenCalled();
  });

  it('finishes a retry when the file was already removed', async () => {
    const { storage, store } = setup({ path: STORED, thumbnail: null });
    storage.removeFile.mockRejectedValueOnce(Object.assign(new Error('gone'), { code: 'ENOENT' }));

    await expect(eraseMediaPhysically(storage, store, 'org-1', 'm-1')).resolves.toEqual({
      physicallyDeleted: true,
    });
    expect(store.eraseMedia).toHaveBeenCalled();
  });

  it('keeps the row when storage refuses, so the caller retries', async () => {
    const { storage, store } = setup({ path: STORED, thumbnail: null });
    storage.removeFile.mockRejectedValueOnce(new Error('AccessDenied'));

    await expect(eraseMediaPhysically(storage, store, 'org-1', 'm-1')).rejects.toThrow('AccessDenied');
    expect(store.eraseMedia).not.toHaveBeenCalled();
  });

  it('refuses to report a file deleted when it is not in this storage', async () => {
    // e.g. FRONTEND_URL changed after the upload: skipping would leave the bytes
    const { storage, store } = setup({ path: 'https://old-host.example/uploads/x.png', thumbnail: null });

    await expect(eraseMediaPhysically(storage, store, 'org-1', 'm-1')).rejects.toThrow(
      'MEDIA_LOCATION_UNKNOWN'
    );
    expect(storage.removeFile).not.toHaveBeenCalled();
    expect(store.eraseMedia).not.toHaveBeenCalled();
  });

  it('leaves a thumbnail that points outside this storage alone', async () => {
    const { storage, store } = setup({ path: STORED, thumbnail: 'https://cdn.elsewhere.example/t.jpg' });

    await eraseMediaPhysically(storage, store, 'org-1', 'm-1');

    expect(storage.removeFile.mock.calls.map((c) => c[0])).toEqual([STORED]);
    expect(store.eraseMedia).toHaveBeenCalled();
  });
});
