---
name: Repository Rules
description: Cross-cutting rules for MCEngine/server-expressjs, covering the HTTP contract its two client repositories depend on, what verify means, and which docs move with a change.
---

# Repository Rules

Orientation, layout and commands live in
[`../wiki/context/repository-map.md`](../wiki/context/repository-map.md). Topic rules live in
their own files, listed in [`../index/agents-index.md`](../index/agents-index.md).

## The API is a contract

* `MCEngine/plugin-manager` (the Minecraft plugin) and `MCEngine/client-reactjs` (the web
  panel) are both clients of this service's HTTP API.
* The MCEngine-family Minecraft plugins call the central routes under `src/modules/central/`
  with `database.type: central`.
* A change to a route, a payload, or an error shape is a change those repositories compile
  against. Update the contract page in the same commit, or a consumer breaks silently.

## Verify means `npm run check`

`npm run check` runs `tsc --noEmit` and then the full Vitest suite. A task is verified only
when both halves pass, not just the tests.

## Docs that move with a change

| Change | Update in the same commit |
|---|---|
| A `/api/v1` route, payload or error shape | `wiki/information/api-contract.md` |
| A central plugin route | `wiki/information/central-api.md` |
| A table, column or constraint | `wiki/information/data-model.md` |
| An environment variable | `src/config.ts`, `.env.example`, `wiki/environments/env.md` |
| The Dockerfile or the volume layout | `wiki/environments/deployment.md` |
| An upload or external-fetch guard | `wiki/security/artifact-upload.md` or `wiki/security/external-fetch.md` |
| A file under `.agents/` or `wiki/` | the index that owns its scope |
