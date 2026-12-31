---
type: Log
title: krateo-keycloak-theme — log
description: Curated history of krateo-keycloak-theme.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [log, history]
timestamp: 2026-12-24T00:00:00Z
---

# Log

## 2026-12-31 — 0.4.0: an optional link to the privacy notice

An installation can show a link to its privacy notice on the sign-in pages: the realm attribute `krateoPrivacyNotice`, one https address per language with a default language ([configuration.md](configuration.md#a-link-to-the-privacy-notice)). The link stands under the card of every page of the login theme, in English and Italian, and opens in a new tab. Without the attribute the pages are as before. `test/privacy-notice.test.ts` and `e2e/privacy-notice.spec.ts` keep this.

Image `26.8.3-0.4.0`, the same Keycloak 26.8.3.

## 2026-12-25 — 0.3.3: Italian texts for every key the pages use

Image `26.8.3-0.3.3`, the same Keycloak 26.8.3.

Four texts that showed in English on the Italian pages are now Italian: "Sign out from other devices", the instruction under "Forgot password?" for a person who signs in with a username, and the "Show password" and "Hide password" labels. So are the names of two required actions (recovery codes, a passkey) and of how a security key connects ("Internal", "Unknown"), and four more ways to sign in that "Try another way" can offer (recovery code, certificate, email verification, username and password). `test/i18n-used-keys.test.ts` reads the pages' source for the keys they use and fails when one has no text of its own in English or Italian; the keys the server fills in at run time (required actions, the ways to choose, the transport names) are checked as families.

The page that sets up an authenticator app asks for the name of the device first and for the code last: a code is only valid for a short time, so nothing is left to fill in after it.

## 2026-12-25 — 0.3.2: "Try another way" only when there is another way

Image `26.8.3-0.3.2`, the same Keycloak 26.8.3.

The link "Try another way" is shown only when there is another way to choose. The selection page lists only the ways there are to choose. `test/try-another-way.test.ts` keeps this.

## 2026-12-24 — 0.3.1: the authenticator app set-up fits a small window

Image `26.8.3-0.3.1`, the same Keycloak 26.8.3.

The page that sets up an authenticator app is the tallest page of a first sign-in. Its spacing is tighter now, on that page only, so in a window 520 wide its button ends at 778 pixels or less (it was 846), in English and Italian: in the first set-up, with a second app, from the account, and after a wrong code. The QR code keeps its size, 160 pixels. With the key in words unfolded the page is longer, as before.

## 2026-12-24 — 0.3.0: Italian, next to English

Image `26.8.3-0.3.0`, the same Keycloak 26.8.3.

The sign-in pages and the mails have Italian texts for every key of the theme, in the portal's words ("Accedi", "a Krateo PlatformOps"). The theme draws a language only when the realm lists it (Keycloak's own rule, set in the realm: `internationalizationEnabled`, `supportedLocales`, `defaultLocale`); an installation that sets nothing stays English whatever the browser asks for. `email/theme.properties` lists `locales=en,it`. The "plain words" page for the actions a link asks for (`info.ftl`) works for Italian too. English: `backToLogin` reads "« Back to sign in" (Keycloak's is "« Back to Login"), and the page title of the bare HTML is "Sign in". The three one-time-code refusals stay word for word identical in Italian too. Italian uses the typographic apostrophe only (a message format eats an ASCII one in a hand-written file); `test/i18n-languages.test.ts` refuses the ASCII one, a key missing in either language, and a changed placeholder. e2e: `e2e/languages.spec.ts`.

The error page of a first sign-in through an identity provider that cannot be completed has the theme's own sentence, in both languages: what happened, and whom to ask.

## 2026-12-23 — 0.2.2: a way out of the one-time code page, and a sign-in page left open

Image `26.8.3-0.2.2`, the same Keycloak 26.8.3.

The one-time code page ends with "Back to" the application (when the client has a base URL), or, in the step-up popup, with "Cancel and close this window", now inside the card. The hint about a lost
app mentions another way only when there is one.

Somebody opens the sign-in page, asks for a new password, sets it from the mail in another tab, and then uses the first tab: Keycloak answered "We are sorry... Cookie not found", which reads
like a refused password. It is now an expired page: what happened, that the password is fine, and to start again from the application (no link: Keycloak no longer knows which one it was). Other errors keep their page.

## 2026-12-22 — 0.2.1: the set-up mail fits invited people and names the authenticator app

Image `26.8.3-0.2.1`.

The mail that sets up an account (Keycloak's *execute actions*) no longer says the person's request was approved, which was untrue for somebody an administrator invited: the title is "Set up your account" and the body "Your account on {0} is ready. ...", and the footnote "If you were not expecting this, ignore this email". When the link also asks for an authenticator app (CONFIGURE_TOTP with the address or the password), one sentence is added ("You will also set up an authenticator app, so have your phone at hand.") and the button reads "Set up your account". Without it nothing else changes. English only; needs a release.

## 2026-12-22 — 0.2.0: second-factor pages, security notices, the account page

Image `26.8.3-0.2.0`. English only.

**Sign-in pages**

- The second factor is drawn by the theme, with one style per button role: set up an authenticator app, register and use a
  security key, choose a method, remove a factor, and the errors, each with a next step.
- A refused code says why: "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30
  seconds." A locked account shows the same text, so nobody can tell it is locked.
- "Signing in as <name>. Not you?" replaces the bare username and "Restart login".
- New: "This page has expired", and the pages for people who arrive from their own sign-in system. The realm's user profile form
  takes the theme's look, also for attributes added later.

**Emails**

- "Account request" and "account" replace "access request" and "access". Every email carries "Account: <username>".
- New: connect a sign-in from another system.
- New: security notices when a way to sign in is added, changed or removed, without a link. Off until the realm switches the
  `email` events listener on (`docs/api.md`).

**Account page**

- Keycloak's account console with the portal's logo, colours, font and title. A realm uses it with `accountTheme: krateo`.

**For automation:** the review-profile page's selectors changed (`docs/automation.md`).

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
