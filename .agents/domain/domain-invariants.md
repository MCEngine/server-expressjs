---
name: Domain Invariants
description: The account, organization and catalogue rules of server-expressjs that are domain facts, not permission checks to relax.
---

# Domain Invariants

* **Only organizations publish.** An account of type `user` never owns a product.
* **One product page carries exactly one jar.** Enforce it in the schema, not only in a
  handler. See [`../database/persistence.md`](../database/persistence.md).
* **An account always keeps at least one way in.** Removing the last identity from an account
  with no password is refused. There is no support flow to undo it.
* **A version is addressed by its path.** Publishing is
  `PUT /api/v1/products/:id/versions/:version`, and a `version` in the body is refused rather
  than ignored. See
  [`../memory/decisions/version-addressed-by-path.md`](../memory/decisions/version-addressed-by-path.md).
* **An org-owned token acts as the organization.** Its creator is recorded in the payload and
  in the organization's audit trail, which is the only record of which admin minted it.
