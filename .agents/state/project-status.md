---
name: Project Status
description: Current state of the server-expressjs repository, including implemented capabilities, build and test health, and versions, as last verified.
tags:
  - agents/state
updated: 2026-12-05
---

# Project Status

> [!abstract] Snapshot
> Version 0.7.0. The platform API and the central plugin routes are implemented. There is no CI workflow. The git history carries no tags in this clone.

## Implemented Capabilities

- Accounts, organizations, sessions and scoped tokens: complete, see [[domain-invariants]] and [[security-invariants]]
- Product catalogue with jar inspection, versions addressed by path: complete, see [[0002-version-addressed-by-path]]
- Fleet control plane, audit trails, external source resolver, news: complete, see [[repository-map]]
- Central plugin routes behind `MCCENTRAL_SERVER_API_KEY` (MCIdentity family, economy family, MCAgents, MCMembership, MCAgents chat, MCPackage, MCLog, MCStory, MCMultiverse, MCRealm) and the `ask_global` brain: complete, see `wiki/information/central-api.md`
- Optional demo account: complete, see [[0007-demo-account]]
- Container image: complete, see [[container-image]]

## Build and Test Health

| Check | Command | Last Result | Verified |
|-------|---------|-------------|----------|
| Typecheck and tests | `npm run check` | not run | 2026-12-05 |
| Build | `npm run build` | not run | 2026-12-05 |

## Versions and Environment

- `version` `0.7.0` and `engines.node` `>=22` in `package.json`; dependencies pinned by `package-lock.json`.
- Base image `node:22-bookworm-slim` in `Dockerfile`.

## Last Change

- [[2026-12-05-update-agent-docs|Update Agent Docs]]
