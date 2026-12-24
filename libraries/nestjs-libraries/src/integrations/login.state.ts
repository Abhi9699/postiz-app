// Added by PrimusPost, 2026-12-24: the public channel list reports the state of a login. See NOTICE.md.
import type { Integration } from '@prisma/client';
import type { SocialProvider } from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';

/**
 * What an API caller needs to warn someone before their login stops working.
 *
 * `tokenExpiration` is null for a provider whose token a background workflow
 * renews (`refreshCron`): that date is the next renewal, not the end of the
 * login. A renewal that fails shows up as `refreshNeeded`.
 */
export function loginState(
  integration: Pick<Integration, 'refreshNeeded' | 'tokenExpiration'>,
  provider: Pick<SocialProvider, 'refreshCron'> | undefined
) {
  return {
    refreshNeeded: integration.refreshNeeded,
    tokenExpiration: provider?.refreshCron ? null : integration.tokenExpiration,
  };
}
