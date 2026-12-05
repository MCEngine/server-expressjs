---
name: Container Image
description: How the Dockerfile of server-expressjs builds and runs the service, including the volume, defaults and healthcheck.
tags:
  - agents/domain
  - area/docker
related:
  - "[[0003-container-image-shape]]"
  - "[[0004-native-module-install]]"
  - "[[0006-writable-paths]]"
source-paths:
  - Dockerfile
  - .dockerignore
  - test/image.test.ts
updated: 2026-12-05
---

# Container Image

`Dockerfile` has three stages on `node:${NODE_VERSION}` (default `22-bookworm-slim`): `build` (all dependencies, `npm run build` to `dist/`), `deps` (production dependencies) and `runtime`. Human deployment notes are in `wiki/environments/deployment.md`.

## Rules and Invariants

- Every `npm ci` uses `--ignore-scripts`, and the `deps` stage opens an in-memory `better-sqlite3` database to prove the native addon loaded: [[0004-native-module-install]].
- The runtime stage sets `NODE_ENV=production`, `PORT=3000`, `STORAGE_DIR=/data/storage` and `DATABASE_URL=file:/data/app.sqlite`. Every writable default sits under `VOLUME ["/data"]`; `test/image.test.ts` checks that the `ENV` lines and the `VOLUME` line agree: [[0006-writable-paths]]. ^volume-rule
- The runtime runs as the unprivileged `node` user, exposes port 3000 and starts with `CMD ["node", "dist/index.js"]`, so `src/index.ts` receives SIGTERM.
- `HEALTHCHECK` calls `/health/ready`, not `/health`, because readiness is what orchestrators gate on: [[0003-container-image-shape]].
- Migrations run at startup from the literal list in `src/db/migrator.ts`; there is no separate migrate step.
