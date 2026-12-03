---
name: Add a Central Plugin Family
description: Steps for adding central storage routes for an MCEngine-family plugin under src/modules/central behind SERVER_API_TOKEN.
---

# Add a Central Plugin Family

Why the central routes sit at the plugins' own paths and mount only with a secret:
[Application Structure](../../architecture/app-structure.md).

## Steps

1. **Take the plugin's paths.** Read the plugin's central client to get the exact prefix and
   payloads it already calls. The paths are the plugin's, not this service's.
2. **Add the tables.** Follow [Add a Database Migration](../database/add-migration.md),
   naming the migration `{NNN}-central-{plugin}` and prefixing the plugin's tables with its
   name.
3. **Create the folder.** Add `src/modules/central/{plugin}/` with `repository.ts`
   (`createCentral{Name}Repository(db)`), `routes.ts`
   (`createCentral{Name}Router(repository, clock)`) and an `index.ts` re-exporting both.
   `src/modules/central/mcstory/` is a complete example.
4. **Reuse the shared pieces.** Parse UUIDs and integers with `uuidSchema`, `uuidParam`,
   `integerSchema` and `intParam` from `src/modules/central/http.ts`, and stamp times from
   the clock. A plugin that shares the account and page tables builds on
   `src/modules/central/universe/`, as `mcmultiverse/` and `mcrealm/` do.
5. **Register it.** In `src/modules/central/index.ts`, add the repository to
   `CentralServices`, build it in `createCentralServices`, and mount it in `mountCentral`
   with `app.use('/{prefix}', guard, ...)`. If the plugin sends large bodies, add its prefix
   to the 8 MB JSON parser in `src/app.ts`.
6. **Test it.** Add `test/central-{plugin}.test.ts` using `buildCentral` from
   `test/central-helpers.ts`, including a request without the secret.
7. **Document it.** Add a section for the plugin to `wiki/information/central-api.md` and its
   tables to `wiki/information/data-model.md` in the same commit.
8. **Verify.** Run `npm run check`.
