---
name: Testing Rules
description: How the Vitest suites of server-expressjs build apps, configs and databases, and the guards that run inside npm run check.
---

# Testing Rules

Suites are `test/**/*.test.ts`, run by Vitest with Supertest.

* **Build an app per suite and drive it in-process.** `createApp()` never listens, so nothing
  shares state between files and nothing needs a free port. Helpers are in `test/helpers.ts`.
* **A test never mutates `process.env`.** `test/helpers.ts` builds a config from a literal.
  The environment is shared state and leaks between suite files.
* **The test database is a real file, not `:memory:`.** WAL and foreign-key enforcement are
  what production uses, and an in-memory database differs on both.
* **A schema rule gets a case in `test/db-constraints.test.ts`.**
* **A security fix ships with a regression test that fails against the old code.**

## Guards inside `npm run check`

* Nothing under `src/` may be git-ignored (`test/repository.test.ts`). See
  [`../memory/decisions/gitignore-anchoring.md`](../memory/decisions/gitignore-anchoring.md).
* Every path the image's runtime stage defaults to must be absolute and under its declared
  `VOLUME` (`test/image.test.ts`). See
  [`../memory/decisions/writable-paths.md`](../memory/decisions/writable-paths.md).
* Every directory the configuration requires is checked for writability before the first
  connection (`test/writable.test.ts`).
