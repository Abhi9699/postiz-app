// Added by PrimusPost, 2026-12-24: channel deletion tests. See NOTICE.md.
import { describe, it, expect, vi } from 'vitest';
import { deleteChannelWithPosts } from '../channel.deletion';

function setup(groups: string[]) {
  const done: string[] = [];
  const channels = {
    getPostsForChannel: vi.fn(async (_org: string, _id: string) =>
      groups.map((group) => ({ group }))
    ),
    deleteChannel: vi.fn(async (_org: string, id: string) => {
      done.push('channel');
      return { id };
    }),
  };
  const posts = {
    deletePost: vi.fn(async (_org: string, group: string) => {
      await new Promise((resolve) => setTimeout(resolve, 1));
      done.push(group);
    }),
  };
  return { channels, posts, done };
}

describe('deleting a channel', () => {
  it('cancels every post before the channel goes', async () => {
    const { channels, posts, done } = setup(['a', 'b', 'c']);

    await expect(deleteChannelWithPosts(channels, posts, 'org-1', 'ch-1')).resolves.toEqual({
      id: 'ch-1',
    });
    expect(done.slice(0, 3).sort()).toEqual(['a', 'b', 'c']);
    expect(done[3]).toBe('channel');
    expect(posts.deletePost).toHaveBeenCalledWith('org-1', 'a');
  });

  it('reports a post it could not cancel, tries the rest and keeps the channel', async () => {
    const { channels, posts, done } = setup(['a', 'b', 'c']);
    posts.deletePost.mockRejectedValueOnce(new Error('database is down'));

    await expect(deleteChannelWithPosts(channels, posts, 'org-1', 'ch-1')).rejects.toThrow(
      'database is down'
    );
    expect(done.sort()).toEqual(['b', 'c']);
    expect(channels.deleteChannel).not.toHaveBeenCalled();
  });

  it('deletes a channel that has no posts', async () => {
    const { channels, posts } = setup([]);

    await deleteChannelWithPosts(channels, posts, 'org-1', 'ch-1');
    expect(posts.deletePost).not.toHaveBeenCalled();
    expect(channels.deleteChannel).toHaveBeenCalledWith('org-1', 'ch-1');
  });
});
