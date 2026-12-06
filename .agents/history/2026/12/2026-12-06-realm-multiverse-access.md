---
name: 2026-12-06 Realm and Multiverse Access Task Record
description: Per instance API keys, world and realm open, close and access rules, account membership, the MCRealm instance registry and world bundles, with one entry per task.
tags:
  - agents/history
  - area/central
date: 2026-12-06
---

# Task: realm and multiverse access on the central server

## Why

Asked for: MCRealm and MCMultiverse get permission nodes for every command, realms and worlds
that open and close instead of being deleted, and access checked against the database, with
membership types for premium only realms. MCRealm becomes central only and runs across many
game server instances on one or many machines, sending players with the 1.21 transfer packet
when a world is already loaded elsewhere. Both plugins read `MCCENTRAL_SERVER_URL` and
`MCCENTRAL_SERVER_API_KEY` from config.yml, then from the machine environment. This server ships
first, because both plugins call the routes it adds.

## The decisions that were not in the request

**One key name everywhere.** The master key is read from `MCCENTRAL_SERVER_API_KEY`, replacing
`SERVER_API_TOKEN`, so a machine running this server and game servers can share one variable.
Nothing is in production, so there is no fallback to the old name.

**Per instance keys, post-quantum.** Besides the master key, an admin creates keys scoped to
route families (`mcrealm`, `mcmultiverse`, ...). Each is an ML-DSA-65 key pair and only its
public key is stored; requests are signed, so no secret crosses the wire; a key can be revoked, and
every key is rate limited per minute. Bodies on the universe, mcrealm and mcmultiverse routes are
strict and refuse unknown fields.

**Close, never delete.** The routes that deleted a world or a realm are replaced by open and
close. A closed world or realm refuses access; its data stays.

**Access rules.** A world or realm may require one of a set of membership types and may allow or
deny single accounts. Deny beats everything, an allow entry beats the membership requirement,
and no rule at all means open.

**Membership on this server.** `universe_account_membership` holds one membership type per
account with an optional expiry, so MCRealm needs no membership plugin.

**Instances and leases.** MCRealm instances register with a public host and port and send a
heartbeat; a world is loaded by at most one instance at a time through a renewable lease. A
transfer ticket is single use and expires after 30 seconds.

**World bundles.** A zipped world folder is stored through the existing storage driver; only the
lease holder may upload it.

## Tasks

| # | Title | Branch | PR |
|---|---|---|---|
| 1 | This record | `plan/realm-multiverse-access` | #73 |
| 2 | API keys, key rename, rate limit, strict bodies | `feat/central-api-keys` | #74 |
| 3 | World open, close and access rules | `feat/world-access` | #75 |
| 4 | Account membership | `feat/account-membership` | #76 |
| 5 | Realm open, close and access check | `feat/realm-access` | #77 |
| 6 | Instance registry, world leases, transfer tickets | `feat/instance-registry` | #78 |
| 7 | World bundles | `feat/world-bundles` | #79 |
| 8 | Release 0.8.0 | `release/0.8.0` | #80 |

MCRealm/mcrealm and MCMultiverse/mcmultiverse depend on this chain and merge after it.

### Task 1 — plan/realm-multiverse-access

The record and the open work item. Nothing else changes.

### Task 2 — feat/central-api-keys

- The master key is read from `MCCENTRAL_SERVER_API_KEY`; every mention of the old name in
  `src`, `test`, `.env.example`, `wiki/` and `.agents/` moved with it.
- Migration `011-central-api-keys` and `src/modules/central/keys/` (scopes, key material,
  signature, replay guard, repository, service, authenticator). The owner asked for
  post-quantum keys during the task and approved `@noble/post-quantum`: an issued key is an
  ML-DSA-65 seed (`mcc_<id>.<seed>`), the server keeps the public key, and each request is
  signed (`MCC-MLDSA65 key=,ts=,nonce=,sig=`) over method, path, timestamp, nonce and body hash.
  `express.json` keeps the raw body (`src/http/rawBody.ts`) for that check. `mountCentral` takes `{ masterKey, ratePerMinute }` and
  guards each prefix with its family scope plus a per caller window limiter
  (`MCCENTRAL_RATE_LIMIT_PER_MINUTE`, default 1200).
- `npm run central-key -- create|list|revoke` in `src/cli/`.
- Universe and mcrealm bodies are strict through `strictObject`.
- Next tasks build their new schemas on `strictObject` and are reached through the same guard.

### Task 3 — feat/world-access

- Migration `012-world-access`: `universe_world_property.status` and `universe_world_access`.
- `src/modules/central/access/` holds the rules shared by worlds and realms: the pure
  `decideAccess`, a table generic rule store, a `MembershipLookup` interface (`NO_MEMBERSHIP`
  until task 4) and `mountAccessRoutes`.
- `DELETE /worlds/:id` is gone; `POST /worlds/:id/open|close` and the world access routes serve
  both prefixes. The account key moved to `src/modules/central/accountParams.ts` and MCRealm's
  services to `mcrealm/services.ts` to keep imports one way.
- Task 4 swaps `NO_MEMBERSHIP` for the membership table; task 5 reuses the rule store for realms.

### Task 4 — feat/account-membership

- Migration `013-account-membership` and `universe/membership.ts` (repository and
  `MembershipLookup`), with `GET|PUT|DELETE /accounts/:type/:uuid/membership` on both prefixes.
- The world access check now reads it; `NO_MEMBERSHIP` is gone.
- Task 3 also gained a test fix: the 010 round trip rolls back later migrations first.

### Task 5 — feat/realm-access

- Migration `014-realm-access`: `mcrealm_realm_property.status` and `mcrealm_realm_access`.
- `DELETE /realms/:id` and the `has_worlds` refusal are gone; `POST /realms/:id/open|close`,
  realm rules and `GET /realms/:id/access/:type/:uuid` reuse the access module and the
  membership repository.

### Task 6 — feat/instance-registry

- Migration `015-realm-instances`: `mcrealm_instances`, `mcrealm_world_leases`,
  `mcrealm_transfer_tickets`.
- `src/modules/central/mcrealm/instances/`: pure `liveness.ts` (30 second heartbeat, placement),
  `registry.ts`, `leases.ts`, `tickets.ts` and `routes.ts`, mounted on `/api/mcrealm`.
- The plugin renews its leases with its heartbeat; task 7 lets the lease holder upload the
  world folder.

### Task 7 — feat/world-bundles

- `Storage.putStream` (disk and memory) streams with a byte cap and a running SHA-256.
- Signed requests now sign a body hash: of the JSON bytes, or the `x-mcc-content-sha256` a
  streamed upload declares (`guard.ts`).
- Migration `016-world-bundles` and `src/modules/central/mcrealm/bundles/`: upload by the lease
  holder only, download with the hash, replaced objects deleted.
  `MCCENTRAL_WORLD_BUNDLE_MAX_MB` (default 1024). `createCentralServices` now needs `storage`.

### Task 8 — release/0.8.0

- `version` 0.8.0 in `package.json` and `package-lock.json`, `wiki/logs/0/8/0/CHANGELOG.md`,
  project status and open work closed. `npm run check` passed (419 tests) and `npm run build`
  passed.
