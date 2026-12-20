// Added by PrimusPost, 2026-12-21: physical media erasure for account deletion (§A #90). See NOTICE.md.
import type { IUploadProvider } from '@gitroom/nestjs-libraries/upload/upload.interface';

export interface ErasableMedia {
  path: string;
  thumbnail: string | null;
}

export interface MediaErasureStore {
  // Soft-deleted rows included: a file the library hides still has its bytes
  getMediaForErasure(org: string, id: string): Promise<ErasableMedia | null>;
  eraseMedia(org: string, id: string): Promise<unknown>;
}

type FileRemover = Pick<IUploadProvider, 'removeFile' | 'isStoredUrl'>;

// A file someone else already removed counts as removed, so a retry after a
// partial run finishes the job instead of failing on the first file forever
async function removeIfPresent(storage: FileRemover, url: string) {
  try {
    await storage.removeFile(url);
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw err;
    }
  }
}

/**
 * The bytes AND the row, unlike the library's delete, which only sets
 * deletedAt. Account erasure needs the file gone from storage.
 *
 * Idempotent: an id this organization does not hold (never existed, or erased
 * by an earlier run) answers the same, since nothing of it is left.
 *
 * Fails closed: the file itself must sit in this instance's storage, or the
 * call throws. A path that no longer matches (FRONTEND_URL or the bucket URL
 * changed since the upload) would otherwise skip the bytes and still report
 * them deleted. The thumbnail is optional metadata a client may point anywhere,
 * so it is removed only when it is stored here. Any other storage error
 * propagates, so the caller keeps retrying instead of recording an erasure
 * that did not happen.
 */
export async function eraseMediaPhysically(
  storage: FileRemover,
  store: MediaErasureStore,
  org: string,
  id: string
): Promise<{ physicallyDeleted: true }> {
  const media = await store.getMediaForErasure(org, id);
  if (media) {
    if (!storage.isStoredUrl(media.path)) {
      throw new Error('MEDIA_LOCATION_UNKNOWN');
    }
    await removeIfPresent(storage, media.path);
    if (media.thumbnail && storage.isStoredUrl(media.thumbnail)) {
      await removeIfPresent(storage, media.thumbnail);
    }
    await store.eraseMedia(org, id);
  }
  return { physicallyDeleted: true };
}
