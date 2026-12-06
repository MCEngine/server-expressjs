---
name: Security Invariants
description: The security rules server-expressjs must never relax, covering storage paths, secret hashing, sign-in, guards and jar inspection.
tags:
  - agents/domain
  - area/security
related:
  - "[[domain-invariants]]"
source-paths:
  - src/lib/zip.ts
  - src/lib/net.ts
  - src/storage/index.ts
  - src/modules/auth/middleware.ts
  - src/modules/product/jar.ts
updated: 2026-12-05
---

# Security Invariants

Rules to keep. The threat models are `wiki/security/artifact-upload.md` and `wiki/security/external-fetch.md`; their Open sections name what is not defended yet.

## Paths and uploads

* **Never build a filesystem path from user input.** Uploaded filenames are stored as data.
  The path a file is written to is an opaque key from `generateStorageKey()` in
  `src/storage/index.ts`. This is the whole path-traversal defence and it has no exceptions.
* **MCRealm world bundles (`src/modules/central/mcrealm/bundles/`) are stored as given and
  never unpacked**, streamed through `Storage.putStream` with a byte cap.
* **`src/lib/zip.ts` never decompresses, and must not start.** Every fact the upload path
  needs is in the central directory. Extracting to learn a size is how a zip bomb wins.
* **The nine ordered upload checks live in `src/modules/product/jar.ts`.**
* **`/sources/resolve` goes through the private-range check in `src/lib/net.ts`**, which keeps
  it from being SSRF.

## Secrets

* Passwords are hashed with scrypt from `node:crypto`, which needs no native build.
* API tokens and refresh tokens are stored as SHA-256 digests, with a separate non-secret
  prefix for lookup and display.
* A token is returned by exactly one route, once, at creation.
* Central API keys (`src/modules/central/keys/`) are ML-DSA-65 key pairs: only the public key
  is stored, `npm run central-key -- create` prints the seed once, and every request is signed
  with a timestamp and a nonce that `replayGuard.ts` refuses to see twice. Verify the
  signature before admitting the nonce, so an unsigned request cannot burn one.

## Sign-in

* **A failed sign-in must not reveal which addresses are registered.** The unknown-account
  path verifies against a decoy hash so it costs the same as the wrong-password path, and
  both return the same code and the same words.
* **An access token being valid is not enough.** Every request re-checks that the session it
  names is still live, so signing out takes effect before the JWT expires.

## Guards

`requireSession` and `requireScope` in `src/modules/auth/middleware.ts` are different guards.
A person's session satisfies any scope. An API token satisfies only what it was granted, and
is refused where a person is required, so a leaked CI credential cannot mint itself a wider
one.

`requireCentralKey` in `src/modules/central/guard.ts` guards the central plugin routes. The
master key (`MCCENTRAL_SERVER_API_KEY`, bearer) opens every family; an issued key's signature
opens only its scopes.
Central bodies are built with `strictObject` from `src/modules/central/http.ts`, so unknown
fields are refused; keep new central schemas on it.
