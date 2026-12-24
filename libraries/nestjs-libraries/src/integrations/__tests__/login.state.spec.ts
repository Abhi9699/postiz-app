// Added by PrimusPost, 2026-12-24: login state tests. See NOTICE.md.
import { describe, it, expect } from 'vitest';
import { loginState } from '../login.state';

const ends = new Date('2027-02-20T10:00:00.000Z');

describe('login state on the public channel list', () => {
  it('reports when a login ends', () => {
    expect(loginState({ refreshNeeded: false, tokenExpiration: ends }, {})).toEqual({
      refreshNeeded: false,
      tokenExpiration: ends,
    });
  });

  it('gives no end date for a login a workflow renews', () => {
    expect(
      loginState({ refreshNeeded: false, tokenExpiration: ends }, { refreshCron: true })
    ).toEqual({ refreshNeeded: false, tokenExpiration: null });
  });

  it('still reports a renewal that failed', () => {
    expect(
      loginState({ refreshNeeded: true, tokenExpiration: ends }, { refreshCron: true })
        .refreshNeeded
    ).toBe(true);
  });
});
