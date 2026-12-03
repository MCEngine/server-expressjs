---
name: Agent Entry File
description: Summary of MCEngine/server-expressjs for agents, with its modules, boundaries and links to the detailed agent docs.
---

# server-expressjs

`MCEngine/server-expressjs`, published as `@mcengine/server-expressjs`, is the central
Express server behind MCPluginManager. It holds accounts and organizations, the artifact
catalogue that organizations publish plugin and mod jars to, the scoped tokens a Minecraft
server downloads with, and the fleet control plane that tells each registered server which
version of each plugin to run. It also serves central storage for the MCEngine-family
Minecraft plugins.

## Modules

* `src/modules/identity`, `auth`: accounts, organizations, sessions and tokens.
* `src/modules/product`, `source`, `src/storage`: the jar catalogue and its storage.
* `src/modules/fleet`: registered servers and their desired state.
* `src/modules/audit`, `news`: event logs and news.
* `src/modules/central`: plugin central data and the `ask_global` brain.
* `src/db`: Kysely persistence over four SQL engines.

## Key boundaries

* The HTTP API is a contract for `MCEngine/plugin-manager` and `MCEngine/client-reactjs`.
* `createApp()` never listens, and only `src/config.ts` reads the environment.
* Only `src/db/` knows which SQL provider is running.

## Where to read next

| Need | File |
|---|---|
| Layout, stack, commands, version carrier | [`.agents/wiki/context/repository-map.md`](.agents/wiki/context/repository-map.md) |
| Contract, verification, docs to update | [`.agents/rules/repository.md`](.agents/rules/repository.md) |
| Tests and the guards in `npm run check` | [`.agents/rules/testing.md`](.agents/rules/testing.md) |
| App composition and module layering | [`.agents/architecture/app-structure.md`](.agents/architecture/app-structure.md) |
| Schema, migrations and providers | [`.agents/database/persistence.md`](.agents/database/persistence.md) |
| Security invariants | [`.agents/security/security-invariants.md`](.agents/security/security-invariants.md) |
| Domain invariants | [`.agents/domain/domain-invariants.md`](.agents/domain/domain-invariants.md) |
| Step-by-step procedures for repeatable tasks | [`.agents/index/skills-index.md`](.agents/index/skills-index.md) |
| Every index | [`.agents/index/root-index.md`](.agents/index/root-index.md) |
| Prior work and decisions | [`.agents/index/memory-index.md`](.agents/index/memory-index.md) |

Branching, commits, pull requests and the plan workflow follow the owner's shared
conventions and are not restated in this repository.
