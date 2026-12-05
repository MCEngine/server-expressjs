---
name: Repository Map
description: Orientation for agents in server-expressjs, covering what lives where, the stack, the commands, the version carrier and what is deliberately absent.
---

# Repository Map

What the service is, for a person: [`wiki/information/overview.md`](../../../wiki/information/overview.md).

## Identity

* Repository `MCEngine/server-expressjs`, package `@mcengine/server-expressjs`, MIT license.
* The central server behind MCPluginManager. Its clients are `MCEngine/plugin-manager` and
  `MCEngine/client-reactjs`, plus the MCEngine-family plugins that use the central routes.
* **Version carrier:** `version` in `package.json` (currently `0.7.0`). Each version has a
  change log at `wiki/logs/{Major}/{Minor}/{Patch}/CHANGELOG.md`. Releases are git tags and
  GitHub releases.

## Stack

Node 22 or later, Express 5, TypeScript in strict mode with `noUncheckedIndexedAccess` and
`exactOptionalPropertyTypes`, Zod for the environment schema, Kysely over SQLite,
PostgreSQL, MySQL and MariaDB, Vitest with Supertest.

## Commands

| Command | Purpose |
|---|---|
| `npm run check` | Typecheck, then the full suite. This is what verify means. |
| `npm run typecheck` | `tsc --noEmit` over `src/` and `test/` |
| `npm test` | Vitest, once |
| `npm run build` | Compile `src/` to `dist/` with `tsconfig.build.json` |
| `npm start` | Run the compiled output, as production does |
| `npm run dev` | Watch mode through `tsx`, no build step |

Setup notes: [`wiki/environments/setup.md`](../../../wiki/environments/setup.md).

## Layout

| Path | What it is |
|---|---|
| `src/index.ts` | Loads config, listens, shuts down on SIGTERM. |
| `src/app.ts` | Builds the app from its dependencies. Never listens. |
| `src/config.ts` | The environment schema. The only reader of `process.env`. |
| `src/errors.ts` | `ApiError` and one constructor per status. |
| `src/http/` | Request context, error handler, one-file multipart, route params. |
| `src/routes/` | `health.ts` (liveness and readiness) and `meta.ts` (`GET /api/v1/meta`). |
| `src/lib/` | Logger, ULIDs, clock, version compare, zip reader, private-range check, vectors, writable-path check. |
| `src/db/` | Typed schema, dialect types, connection factory, plugins, migrator, `migrations/`, `insertSerial`. |
| `src/storage/` | Generated storage keys and the disk and memory drivers. |
| `src/modules/identity/` | Accounts, profiles, handles, emails, orgs, membership, settings. |
| `src/modules/auth/` | Passwords, OAuth identities, sessions, scoped API tokens, guards, demo account. |
| `src/modules/product/` | The catalogue, and `jar.ts` with the upload checks. |
| `src/modules/fleet/` | Registered servers, their inventory, and the desired-state payload. |
| `src/modules/audit/` | Two event tables, written from the route layer. |
| `src/modules/source/` | Mirroring an artifact from an external site. |
| `src/modules/news/` | News with Markdown bodies, written by `NEWS_AUTHORS`. |
| `src/modules/central/` | Plugin central data, one folder per plugin family, plus the `ask_global` brain, behind `SERVER_API_TOKEN`. |
| `test/` | Vitest suites and helpers. |
| `Dockerfile` | Three stages (build, deps, runtime) on `node:22-bookworm-slim`. |
| `.env.example` | Copyable template of every environment key. |
| `wiki/` | Human documentation, indexed by [`project-wiki-index.md`](../../index/project-wiki-index.md). |

## Rules by topic

Listed in [`../../index/agents-index.md`](../../index/agents-index.md).

## Deliberately absent

* Rate limiting, though the contract specifies the limits.
* Artifact signing.
* Redirect re-validation and a DNS-pinning fetch agent for external fetches.
* An OAuth provider redirect. `linkIdentity` and `signInWithIdentity` exist and are tested.
* A CORS layer. See [`../../memory/decisions/no-cors-layer.md`](../../memory/decisions/no-cors-layer.md).
* A CI workflow. There is no `.github/` directory.
* The disk storage driver is single-instance.
