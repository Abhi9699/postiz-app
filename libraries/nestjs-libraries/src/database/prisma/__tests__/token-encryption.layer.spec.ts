// Added by PrimusPost, 2026-12-21: exactly one token-encryption layer may run. See NOTICE.md.
import { afterEach, describe, expect, it } from 'vitest';
import { decryptToken, encryptToken } from '../token-encryption';

const KEY = '0'.repeat(64); // local-mode key, test only

describe('token encryption runs as the only layer', () => {
  afterEach(() => {
    delete process.env.ENCRYPTION_PROVIDER;
    delete process.env.POSTIZ_TOKEN_ENCRYPTION_KEY;
  });

  it('refuses to encrypt when upstream ENCRYPTION_PROVIDER is also set', async () => {
    process.env.POSTIZ_TOKEN_ENCRYPTION_KEY = KEY;
    process.env.ENCRYPTION_PROVIDER = 'local';
    await expect(encryptToken('access-token')).rejects.toThrow(/ENCRYPTION_PROVIDER must stay unset/);
  });

  it('refuses to decrypt when upstream ENCRYPTION_PROVIDER is also set', async () => {
    process.env.POSTIZ_TOKEN_ENCRYPTION_KEY = KEY;
    const stored = await encryptToken('access-token');
    process.env.ENCRYPTION_PROVIDER = 'local';
    await expect(decryptToken(stored)).rejects.toThrow(/ENCRYPTION_PROVIDER must stay unset/);
  });

  it('round-trips a token when only this layer is on', async () => {
    process.env.POSTIZ_TOKEN_ENCRYPTION_KEY = KEY;
    const stored = await encryptToken('access-token');
    expect(stored).not.toBe('access-token');
    expect(String(stored).startsWith('enc:v1:')).toBe(true);
    await expect(decryptToken(stored)).resolves.toBe('access-token');
  });
});
