// Added by PrimusPost, 2026-12-24: a channel is deleted only after its posts are cancelled. See NOTICE.md.
import pLimit from 'p-limit';

interface ChannelStore<T> {
  getPostsForChannel(org: string, id: string): Promise<{ group: string }[]>;
  deleteChannel(org: string, id: string): Promise<T>;
}

interface PostCanceller {
  deletePost(org: string, group: string): Promise<unknown>;
}

/**
 * Cancels every post of the channel, then deletes the channel.
 *
 * Upstream started the cancellations without waiting and ignored their errors,
 * so a caller could be told the channel was gone while one of its posts was
 * still queued. Every post is attempted; if any fails, the first error is
 * thrown and the channel stays, so the caller can ask again. A second call only
 * sees the posts that are left.
 */
export async function deleteChannelWithPosts<T>(
  channels: ChannelStore<T>,
  posts: PostCanceller,
  org: string,
  id: string
): Promise<T> {
  const limit = pLimit(5);
  const groups = await channels.getPostsForChannel(org, id);
  const results = await Promise.allSettled(
    groups.map(({ group }) => limit(() => posts.deletePost(org, group)))
  );

  for (const result of results) {
    if (result.status === 'rejected') {
      throw result.reason;
    }
  }

  return channels.deleteChannel(org, id);
}
