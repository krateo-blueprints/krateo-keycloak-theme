---
type: Integration
title: krateo-keycloak-theme — automation contract
description: The selectors of the krateo theme promised stable for automation (a Playwright harness, page objects), and what each is asserted against in the e2e.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [automation, selectors, e2e]
timestamp: 2026-12-12T10:45:05Z
---

# Automation contract

Automation should select by these, never by antd's internal class names (`ant-*`) or the theme's CSS classes
(`krateo-*`), which are free to change. `e2e/selectors.spec.ts` asserts each of them on the state that documents it
and `e2e/theme.spec.ts` asserts the banner on the failed sign-in, so a change cannot break one silently.

| What | Selector | Notes |
| --- | --- | --- |
| a themed page | `[data-krateo-theme="krateo"]` | the page root; its `data-krateo-page` is the Keycloak page id (`login.ftl`, `login-otp.ftl`, `info.ftl`, `error.ftl` ...) |
| the page title | `h1#kc-page-title` | on every page, themed or Keycloakify's default |
| the card and its band | `[data-krateo="card"]`, `[data-krateo="band"]` | |
| the message banner | `[data-krateo="alert"][data-krateo-alert-type="error"\|"warning"\|"success"\|"info"]` | `role="alert"` when the type is `error`. A failed sign-in shows it once (Keycloak's own message); the login form's fields only turn red |
| one-time code | `input#otp[name=otp]`, label `label[for=otp]` reading "One-time code" | page `login-otp.ftl` |
| error page | `#kc-error-message` | page `error.ftl` |
| the way on, on an information page | `a#kc-info-continue` | page `info.ftl`; "Continue to sign in" for the portal, "Continue" for an action |
| sign-in | `input#username[name=username]`, `input#password[name=password]`, `#kc-login` | page `login.ftl` |
| log out | `#kc-logout` | page `logout-confirm.ftl` |

## Review profile (`login-update-profile.ftl`)

Drawn by the theme (as `idp-review-user-profile.ftl` is, with the same form). Measured by the e2e on Keycloak 26.8.3, for a user with the
`UPDATE_PROFILE` required action:

- heading: `h1#kc-page-title` reads **"Update your details"**;
- submit: one `button#kc-profile-continue` named "Continue" (primary, full width); disabled until the form is valid. Where Keycloak offers
  cancelling there is a second button named "Cancel" (`name="cancel-aia"`);
- fields: `input#email[name=email]`, `input#firstName[name=firstName]`, `input#lastName[name=lastName]`, and every other attribute of the
  realm's user profile by its own name.

These selectors changed with the page: it used to be Keycloakify's default page ("Update Account Information", an `input[type=submit]` named
"Submit" without id or name).

Keycloak's own wording and ids on the pages the theme does not draw can change with a Keycloak upgrade; the e2e is what
notices.
