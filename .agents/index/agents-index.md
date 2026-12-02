---
name: Agents Index
description: Index of this repository's own rule and knowledge files under .agents, excluding the index, wiki and memory folders.
---

# Agents Index

**Scope:** `.agents/`, excluding `index/`, `wiki/` and `memory/`
**Parent:** [Root Index](root-index.md)

Any file added to or removed from this scope is reflected here in the same commit.

## Rules

| File | Purpose |
|---|---|
| [`../rules/repository.md`](../rules/repository.md) | The HTTP contract with client repositories, what verify means, and which docs move with a change. |
| [`../rules/testing.md`](../rules/testing.md) | How suites build apps, configs and databases, and the guards inside `npm run check`. |

## Architecture

| File | Purpose |
|---|---|
| [`../architecture/app-structure.md`](../architecture/app-structure.md) | `createApp`, configuration, module layering, errors and audit recording. |

## Database

| File | Purpose |
|---|---|
| [`../database/persistence.md`](../database/persistence.md) | Schema constraints, migrations, the four SQL providers and SQLite gotchas. |

## Security

| File | Purpose |
|---|---|
| [`../security/security-invariants.md`](../security/security-invariants.md) | Storage paths, secret hashing, sign-in, guards and jar inspection. |

## Domain

| File | Purpose |
|---|---|
| [`../domain/domain-invariants.md`](../domain/domain-invariants.md) | Account, organization and catalogue rules that are domain facts. |
