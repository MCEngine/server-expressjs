---
name: Application Structure
description: How the Express app is composed in server-expressjs, covering createApp, configuration, module layering, errors and audit recording.
tags:
  - agents/domain
  - area/architecture
related:
  - "[[repository-map]]"
  - "[[security-invariants]]"
source-paths:
  - src/app.ts
  - src/config.ts
  - src/errors.ts
  - src/http/
  - src/lib/logger.ts
updated: 2026-12-05
---

# Application Structure

Composition of the Express app: dependency injection through `createApp`, one environment reader, module layering, error rendering and audit recording.

## Composition

* **`createApp()` in `src/app.ts` takes its dependencies as arguments and never binds a
  port.** Listening is `src/index.ts` alone. A route that reaches for a module-level
  singleton cannot be tested against a failing dependency.
* **`src/config.ts` is the only reader of `process.env`.** It is a Zod schema validated once
  at startup, so a missing key is a boot failure rather than a request-time surprise.
* **The central plugin routes mount only when `MCCENTRAL_SERVER_API_KEY` is set.** They live in
  `src/modules/central/`, one folder per plugin family, at the paths the plugins already
  call, not under `/api/v1`.

## Module layering

A module under `src/modules/` is repository, service, validation, routes, in that order of
dependency.

* The repository holds every query and knows no rules.
* The service holds every rule the database cannot carry, and stays free of HTTP.
* The router holds no logic beyond parsing and serializing.

## Errors

Every error a route raises is an `ApiError` from `src/errors.ts`. Anything else that escapes
is a defect, and `src/http/errorHandler.ts` renders it as a bare `internal_error` with no
message, because an unexpected exception's message can carry a query fragment or a path.

## Audit recording

* Audit events are recorded in routes, not services. The route is the only layer holding
  both the actor and the subject.
* An audit write never fails a request. Failures go to the logger, not to the caller.

## Logging

`src/lib/logger.ts` is a JSON-line logger over `console` with no dependency.
