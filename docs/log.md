---
type: Log
title: krateo-keycloak-theme — log
description: Curated history of krateo-keycloak-theme.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [log, history]
timestamp: 2026-12-12T00:00:00Z
---

# Log

## Unreleased — a refused code says why, and the new words for account requests

A refused one-time code now reads "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds." on the sign-in, step-up and set-up pages, and the two locked-account messages carry the identical text (Keycloak words them alike so nobody can tell an account is locked). The emails say "account request" and "account" where they said "access request" and "access" (subject, confirm title, approved title, ignore line). The second-factor pages (authenticator app set-up, security key registration, sign-in, error, choice of method, removal) use one vocabulary ("authenticator app", "security key", "code"), say why the set-up page appears, and every security-key error says what to do next (try again, another way, ask an administrator); Keycloak's own buttons on those pages take the brand's colours. All three emails carry a line "Account: <username>" (not in the subject). The authenticator set-up, security-key register, sign-in and error, choice of method and removal pages are drawn by the theme with its own fields and buttons (one style per role: primary, secondary, danger); the "Signing in as <name>. Not you?" line replaces Keycloak's bare username and "Restart login", and the set-up page's "you need to set up" banner is information, not a warning. The two security notices Keycloak sends after a change (`UPDATE_CREDENTIAL`, `REMOVE_CREDENTIAL`; the realm's events listener `email` switches them on) are in the Krateo frame: what changed (password, authenticator app, security key), when, from which address, "Account: <username>", and "If this was not you, change your password and tell your administrator now." There is no link in them. The "page has expired" page (a step used twice or left too long) is drawn: one sentence, "Start again" and "Continue sign-in". The pages for people who arrive from their own sign-in system (check your details, you already have an account, check your email) and the update-profile page are drawn; the realm's user profile form takes the theme's field look through Keycloakify's class names (`src/login/ui/profileClasses.ts`). The page tests use a second realm as the outside system. The mail that connects a sign-in from another system to an existing account says what the click does and carries "Account: <username>". The review-profile page's selectors changed with it (`docs/automation.md`: heading "Update your details", `button#kc-profile-continue`). English only; needs a release, a new Keycloak image and a new default image in the keycloak chart.

## 2026-12-19 — Keycloak 26.8.3 base (GHSA-4gv3-mc9p-5wqc)

The base image moves from Keycloak 26.6.3 to 26.8.3, pinned by its multi-arch index digest, to take the fix for
GHSA-4gv3-mc9p-5wqc (critical, `keycloak-services` before 26.6.6). The operator source claims in `docs/image.md`
(the `OPTIMIZED_ARG` branch, the three health probes, the custom-image guide) and the login data model in
`docs/step-up.md` were re-read at 26.8.3 and still hold. The Keycloakify target `all-other-versions` already covers 26.8.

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
