---
name: 2026-09-11 Writable Data Task Record
description: Task record for the image defaulting its database onto a read-only path, the three-task plan with one entry per task.
tags:
  - agents/history
  - area/docker
date: 2026-09-11
---

# Task: The image's database default pointed at a read-only directory

## Goal

The image builds and pushes, then crash-loops on boot with `SQLITE_CANTOPEN`.

## Objective

* The image's defaults start a working service with only `JWT_SECRET` supplied.
* Every writable path the image defaults to lives under the volume it declares.
* A directory that is not writable fails startup with the path and the likely cause, not with
  `SQLITE_CANTOPEN`.
* A guard keeps the declared volume and the defaults in step.

## Detail

`DATABASE_URL` defaults to `file:./dev.sqlite`, relative to `WORKDIR /app` — created by Docker
as root, while the runtime runs as `node`. The image set `STORAGE_DIR=/data/storage` and left
`DATABASE_URL` at the source default, so one writable path landed on the volume and the other
did not.

One repository. The version does not move.

## Decisions

| Decision | Value |
|---|---|
| The default | `DATABASE_URL=file:/data/app.sqlite`, beside `STORAGE_DIR` on the volume |
| Preflight | Every directory the service must write to is checked before the first connection |
| A missing directory | Created, not refused — that is the ordinary case on a fresh volume |
| The guard | `test/image.test.ts` parses the `Dockerfile` and asserts every defaulted path is under `VOLUME` |
| `src/config.ts` | **Unchanged.** `file:./dev.sqlite` is the right default for `npm run dev` |

Recorded in [[0006-writable-paths|[[0006-writable-paths]]]].

## Tasks

| # | Title | Scope | Repository | Branch | Files / areas | PR |
|---|---|---|---|---|---|---|
| 1 | Task record | This file, its decision, and the index rows | `server-expressjs` | `chore/writable-data-plan` | `.agents/memory/`, `.agents/index/` | MCEngine/server-expressjs#24 |
| 2 | Default the database onto the volume | The env, the preflight, the guard, the docs | `server-expressjs` | `fix/writable-data-dir` | `Dockerfile`, `src/lib/`, `src/index.ts`, `test/`, `wiki/environments/` | MCEngine/server-expressjs#25 |
| 3 | Release | Logs, this table, the record closed | `server-expressjs` | `chore/writable-data-release` | `wiki/logs/0/0/0/`, `.agents/` | MCEngine/server-expressjs#26 |

## Entries

### Task 1 — chore/writable-data-plan

**This is the third consecutive task where a check passed locally for a reason that did not
exist in the target environment**, and the first two were supposed to have taught it:

| | This machine had | The target did not |
|---|---|---|
| node-gyp | a C compiler | the image has none |
| the untracked file | the file on disk | the repository lacked it |
| this one | `DATABASE_URL` passed by hand | the image sets no such value |

Every boot check written in the previous two tasks exported `DATABASE_URL` explicitly, because
that is what a person does when starting a service by hand. Not one of them ran the image's own
defaults, so not one of them could have caught this — the previous task's own closing entry said
"name what the target environment has that this one does not", and the answer here was a value
my own commands supplied and the image did not.

So the guard is not only the preflight. It is that **the defaults themselves are now a tested
surface**: the `Dockerfile`'s declared volume and its defaulted paths are asserted against each
other, with no daemon required.

Next task depends on: nothing beyond this record.

### Task 2 — fix/writable-data-dir

`DATABASE_URL=file:/data/app.sqlite` joins `STORAGE_DIR` in the runtime stage, a preflight
replaces the driver's error with a useful one, and two guards keep it that way.

**`src/config.ts` was not touched.** `file:./dev.sqlite` is the right default for `npm run dev`,
where the working directory is the repository and writing there is the point. The image is what
was wrong, and the image is what changed.

**The preflight runs before the first connection.** `src/lib/writable.ts` creates each directory
the configuration requires and checks it is writable, failing with the path and the likely cause.
A missing directory is created rather than refused — the ordinary case on a fresh volume. It
strips the `file:` prefix exactly as `createDialect` does, so the path it checks cannot disagree
with the path that gets opened.

**Two guards, neither needing a daemon:**

* `test/image.test.ts` parses the `Dockerfile` and asserts every filesystem path the runtime
  stage defaults to is absolute and under the declared `VOLUME`. Run against the original
  defect — the `DATABASE_URL` line deleted — it fails with *"DATABASE_URL is not set in the
  runtime stage"*.
* `test/writable.test.ts` covers the parsing, the create-if-missing behaviour, and the error
  message.

Verified, including the check every previous task skipped:

| Check | Result |
|---|---|
| The image guard, with the fix removed | fails, naming `DATABASE_URL` |
| The image guard, with the fix | passes |
| `npm run check` | green — **260** tests across eighteen suites |
| **Boot on the image's env shape**, nothing but `JWT_SECRET` supplied by hand | migrations applied, `/health/ready` database check passing |
| What the volume held afterwards | `app.sqlite` **and** `storage/` — both on the volume, neither in the working directory |

That last row is the one that matters. Every boot check in the previous two tasks exported
`DATABASE_URL` itself, so none of them could have seen the image's default at all.

Next task depends on: nothing. The release closes the record.

### Task 3 — chore/writable-data-release

Filled the `PR` column, wrote this entry, and brought `repository-state.md` current.

**The version did not move.**

**The rule that came out of this is narrower and more useful than the last one.** After the
untracked file, the repository state said: *name what the target environment has that this one
does not, and check there.* It was right and it was not enough — here the target did not have
something, it **had fewer things**: no `DATABASE_URL`, because every command written by hand
supplies one.

So the rule gains a second half: **run the defaults.** A check that configures the thing it is
checking has tested the configuration, not the artifact.

Next task depends on: nothing. This closes the record.

## Status

**Done.** All three tasks landed; the table above carries the pull request each merged through.
