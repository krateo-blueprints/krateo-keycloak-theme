---
type: Log
title: krateo-keycloak-theme — log
description: Curated history of krateo-keycloak-theme.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [log, history]
timestamp: 2026-12-12T00:00:00Z
---

# Log

## 2026-12-12 — 0.1.2: installation name ignores case

The "to Krateo PlatformOps · <name>" chip no longer shows a realm display name that only re-capitalises the
realm's name (realm `krateo`, display name `Krateo`), matching the email templates, which already compared
against the capitalised name. Image `26.6.3-0.1.2`.

## 2026-12-12 — 0.1.1: automation hooks

The message banner carries `data-krateo="alert"`, `data-krateo-alert-type` and `role="alert"` (errors), a failed sign-in shows it, and `docs/automation.md` lists the selectors promised stable, each asserted in `e2e/selectors.spec.ts`. The image is `26.6.3-0.1.1`.

## 2026-12-12 — first version

The login theme (eight pages drawn, the rest in the frame), the email theme (execute actions, password reset,
address verification), and the image on Keycloak 26.6.3. Blocked on the frontend's published tokens file:
until it exists, `tokens/` is empty and only the test fixture builds (docs/tokens.md).
