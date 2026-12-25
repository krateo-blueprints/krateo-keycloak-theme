---
type: Decision
title: krateo-keycloak-theme — the one-time-code page and the step-up label
description: What Keycloak's data model gives login-otp.ftl for an ACR step-up (nothing about the gated action), and the copy the page uses instead.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [step-up, otp, acr]
timestamp: 2026-12-12T00:00:00Z
---

# The one-time-code page and the step-up label

The design names the gated action on the step-up page: "<label> needs a stronger sign-in." Keycloak 26.8.3 does
not hand the theme that label, so the page uses generic copy. Nothing is invented.

## What `login-otp.ftl` receives

Read from Keycloak 26.8.3's (re-verified from 26.6.3) `FreeMarkerLoginFormsProvider` and the beans it puts in the data model:

- `otpLogin`: the user's OTP credentials (`id`, `userLabel`) and the selected one;
- `url`, `auth` (attempted username, whether to offer another way), `realm`, `client` (`clientId`, `name`,
  `description`, `baseUrl`, `attributes`: the **client's** attributes, not the request's), `messagesPerField`,
  `message`, `locale`, `properties` (the theme's).

The requested level of authentication (`acr_values` / `claims`) is stored in the authentication session
(`Constants.REQUESTED_LEVEL_OF_AUTHENTICATION`) and any custom authorization-request parameter is stored there
too, as the client note `client_request_param_<name>` (`AuthorizationEndpoint`, the additional request
parameters loop). Neither is put in the data model, and the page's own URL carries none of them
(`login-actions/authenticate?session_code=…&execution=…&client_id=…&tab_id=…`). A theme cannot read them.

## The copy used

A mono "Step 2 of 2" eyebrow, "Additional verification required", "Enter the 6-digit code from your
authenticator app to continue.", the "One-time code" field and "Verify". The same page serves an ordinary
two-factor sign-in (password, then code), where "Step 2 of 2" is true as well. Below the button the hint says "Lost
your authenticator app? Use another way, or ask an administrator to reset it." when Keycloak offers
"Try another way" (shown only when there is another way to choose; `auth.showTryAnotherWayLink`), and "Lost your authenticator app? Ask an administrator to reset it."
when it does not.

## The way out of the page

Keycloak has no cancel for an authentication step: only the required-action pages (set-up) offer one, because
`isAppInitiatedAction` is set only once the action itself is executing (`AuthenticationManager.executeAction`,
note `kc_action_executing`), which is after this page. While this page is up the requested action is only the
client note `kc_action`, which the theme cannot read, so an account page's "Set up" or "Delete" and a plain
sign-in look the same. `url.loginRestartFlowUrl` is no cancel either: it resets the flow and redirects to the
last execution, which is this page again.

What the page offers instead, inside the card as its last line (under the hint and under "Try another way",
styled like it): a link "Back to <client name>" to `client.baseUrl`
(absolute; Keycloak resolves it against the client's root URL). It is not drawn when the client has no base
URL, and not drawn when `window.opener` is set, the portal's step-up popup, where "Cancel and close this
window" (in the same place, inside the card) is the way out and a link would take the popup away from the page that
waits for it. The built-in
clients' names are placeholders (`${client_account-console}`); the name is translated, and if it does not
resolve the link says only "Back".

## To name the action

It takes a small Keycloak provider (a Java SPI, not a theme): an authenticator that wraps `OTPFormAuthenticator`
and copies the portal's parameter from `client_request_param_<name>` into the form (`form.setAttribute(...)`),
so it reaches the data model. The portal would send the label as an additional authorization-request parameter
and the page would render it unchanged as the subject. That is a separate component and a separate decision;
this repository ships the theme only.
