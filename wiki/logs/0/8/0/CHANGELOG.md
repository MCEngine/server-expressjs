# Changelog — 0.8.0

**2026-12-06** — Post-quantum central API keys, worlds and realms that open and close with
access rules, account memberships, and MCRealm across many instances with world bundles.

## Added

- Issued central API keys: ML-DSA-65 key pairs (FIPS 204) scoped to route families, created
  with `npm run central-key`; requests are signed over method, path, timestamp, nonce and body
  hash, and replays are refused. Only public keys are stored.
- A per caller rate limit, `MCCENTRAL_RATE_LIMIT_PER_MINUTE` (default 1200).
- World status (`open` or `closed`), world access rules (`require`, `allow`, `deny`) and the
  access check, on `/api/mcmultiverse` and `/api/mcrealm`.
- Account membership types with an optional expiry, read by the access checks.
- Realm status, realm access rules and the realm access check.
- MCRealm instance registry, world leases, placement and single use transfer tickets.
- MCRealm world bundles, `MCCENTRAL_WORLD_BUNDLE_MAX_MB` (default 1024), and
  `Storage.putStream`.
- Migrations `011` to `016`.
- Dependency `@noble/post-quantum` 0.7.1.

## Changed

- `SERVER_API_TOKEN` is now `MCCENTRAL_SERVER_API_KEY`, the master key.
- Universe and mcrealm request bodies refuse unknown fields.
- `version` in `package.json` from `0.7.0` to `0.8.0`.

## Removed

- `DELETE /worlds/:id` on both prefixes and `DELETE /realms/:id`: worlds and realms close
  instead.

## Upgrading

Rename `SERVER_API_TOKEN` to `MCCENTRAL_SERVER_API_KEY` in the environment. The migrations run
on start and only add tables and columns.
