---
name: Add an Environment Variable
description: Steps for adding a configuration key to the Zod schema in src/config.ts and passing it to the code that needs it.
---

# Add an Environment Variable

Why `src/config.ts` is the only reader of `process.env`:
[Application Structure](../../architecture/app-structure.md).

## Steps

1. **Declare it.** Add the key to the `schema` object in `src/config.ts` with its type,
   bounds and default, and a doc comment saying what it does. A key that is optional when
   blank follows the `SERVER_API_TOKEN` pattern.
2. **Pass it in.** Read it from the `Config` object in `src/index.ts` (when building a
   service) or in `createApp` in `src/app.ts` (when mounting a router), and hand it on as an
   argument. Never read `process.env` anywhere else.
3. **Writable paths.** A key that names a directory must be covered by the writability check
   and, when the image defaults it, sit under a declared `VOLUME`. See the guards in
   [Testing Rules](../../rules/testing.md).
4. **Test it.** Add cases to `test/config.test.ts` through `loadConfig` with a literal
   environment, never by mutating `process.env`.
5. **Document it.** Add it to `.env.example` and `wiki/environments/env.md` in the same
   commit, and to `wiki/environments/deployment.md` if the image sets it.
6. **Verify.** Run `npm run check`.
