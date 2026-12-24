# Notice

This repository contains a modified version of **Postiz** (upstream: https://github.com/gitroomhq/postiz-app), originally licensed under the GNU Affero General Public License v3.0 (AGPL-3.0), copyright (c) its respective authors.

This modified version is maintained by **PrimusPost**. All modifications made by PrimusPost are licensed under the GNU Affero General Public License v3.0 (AGPL-3.0).

## Base Version
- **Upstream Base Release:** `v2.31.0` (commit `fac8de3eda2c79babfba1e962f0e4730479120e7`), merged on 2026-12-24 in `1c9c5ca3`
- **Previous bases:** `v2.30.0` (`9b382b32`, re-based 2026-12-21), `v2.24.0` (`8b84b0dc`, re-based 2026-10-05) and `v2.23.0` (tag `v2.23.0-pp3`). The commits below were re-applied onto `v2.30.0` on 2026-12-21 with `git cherry-pick -x`; the `v2.24.0` SHA, and the original where it differs, are in brackets

## Modifications by PrimusPost

In compliance with AGPL-3.0 §5(a), the following modifications have been made relative to upstream release `v2.31.0`:

| Date | Commit SHA | Description |
|---|---|---|
| 2026-08-15 | `c9c8060c` (`9ef69d29`, `4dfd69c7`) | fix(linkedin): make personal connect possible on a self-serve app (remove `prompt=none` and reduce scopes to `openid profile w_member_social`) |
| 2026-08-15 | `a0ebd4d8` (`ed82af2d`, `29c857ec`) | feat(public-api): thread customer and redirectUrl through connect endpoint |
| 2026-08-15 | `04dbb12e` (`89e0ac22`, `138413a5`) | feat(security): encrypt social tokens at rest via Google Cloud KMS envelope encryption, disable Sentry in code |
| 2026-08-15 | `e5d4c836` (`373e9fb8`) | chore: lock @google-cloud/kms@5.7.0 for token envelope encryption (lockfile regenerated on the `v2.30.0` base) |
| 2026-08-15 | `7dfb7cef` (`1a9f6dad`, `2525a8dd`) | ci: publish fork images to our own ghcr namespace (ghcr.io/abhi9699/postiz-app) |
| 2026-08-15 | `12d82685` (`1c9781d8`, `b6722ebd`) | fix(security): decrypt tokens on nested relations, not just direct queries |
| 2026-09-19 | `a0ac18d0` (`2d4285a8`, `8b89f1ea`) | fix(security): null credentials on delete/disconnect (§A #90) |
| 2026-09-19 | `62467857` (`93ab1236`, `7572e7c6`) | test(security): assert token-encryption passthrough for nulled credentials (§A #90) |
| 2026-11-13 | `dc27a01a` (`4fc63166`) | fix(linkedin): send LinkedIn-Version 202601 on the first-comment call (202306 is sunset) |
| 2026-12-21 | `565d94fa` | fix(linkedin): first-comment call follows `LINKEDIN_API_VERSION` (202611; 202601 sunsets 2027-01-15) |
| 2026-12-21 | `311d3676` | fix(security): refuse to run beside upstream's `ENCRYPTION_PROVIDER` layer (both write the `enc:v1:` prefix) |
| 2026-12-21 | `a1923cd9` | feat(public-api): `DELETE /public/v1/media/:id` erases a stored file and its row physically (§A #90) |
| 2026-12-24 | `8d00be43` | feat(public-api): the channel list sends `refreshNeeded` and `tokenExpiration` (null for a provider that renews its own login) |
| 2026-12-24 | `8d00be43` | fix(integrations): deleting a channel waits for its posts to be deleted, and keeps the channel if one fails |

### Notes on the `v2.31.0` merge
- Upstream `v2.31.0` was merged, not re-applied, so the commits above keep their SHAs.
- `media.service.ts` was the only conflict: the fork's `eraseMedia` and upstream's `getMediaByPath` are both kept.

### Notes on the `v2.30.0` re-base
- `linkedin.provider.ts`: the fork's scopes are kept alongside upstream's `maxConcurrentJob = 8` (upstream `4e55a959`). Upstream already moved every call to `LINKEDIN_API_VERSION = '202611'` (`88505327`) except the comment call, which the fork owns.
- The public API controller moved upstream to `apps/backend/src/public-api/routes/v1/public.integrations.controller.ts`; the fork's connect changes were applied there.
- `.github/workflows/build-containers.yml`: upstream's hardened `"$CONTAINERVER"` shell form is kept, publishing to the fork's ghcr namespace.
- Upstream `v2.26.0` (`4ff97adf`) added its own token encryption, off unless `ENCRYPTION_PROVIDER` is set. This fork keeps its Cloud KMS layer and refuses to start with `ENCRYPTION_PROVIDER` set (`311d3676`).

## Modified Files Not Supporting Source Comments

Per AGPL §5(a), source files that do not support inline comment syntax or are machine-generated configuration/lockfiles are recorded here:
- `package.json`: Added `@google-cloud/kms` dependency for token envelope encryption at rest.
- `pnpm-lock.yaml`: Dependency lockfile updated for `@google-cloud/kms@5.7.0`.
- `libraries/nestjs-libraries/src/database/prisma/schema.prisma`: Made `Integration.token` nullable (`String?`) to allow secure nulling on channel erasure / disconnect.

## License
All modifications copyright (c) 2026 PrimusPost authors.
All modifications are licensed under the GNU Affero General Public License v3.0 (AGPL-3.0). See [LICENSE](./LICENSE).
