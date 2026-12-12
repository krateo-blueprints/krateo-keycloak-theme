---
type: Usage
title: krateo-keycloak-theme — usage
description: Run the image with the Keycloak Operator, set the realm's themes, develop a page against mock contexts, and check what CI checks.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [usage, keycloak]
timestamp: 2026-12-12T00:00:00Z
---

# Usage

## Run the image

Set `spec.image` of the Keycloak custom resource to `ghcr.io/krateo-blueprints/krateo-keycloak:<keycloak
version>-<theme version>`, for example `26.6.3-0.1.2` (see [../examples/keycloak-operator](../examples/keycloak-operator/README.md)).
Keep the operator's version aligned with the image's Keycloak version, as the operator's own documentation
requires. A custom image makes the operator pass `--optimized`.

If Keycloak is served under a path prefix, read [image.md](image.md) first: that option is baked at build time.

## Set the themes

In the realm: `loginTheme: krateo` and `emailTheme: krateo` (realm settings, Themes). The
[krateo-keycloak-realm](https://github.com/krateo-blueprints/krateo-keycloak-realm) chart is where a Krateo
platform's parent realm is declared.

## Develop a page

```console
$ npm ci
$ npm run gen
$ npm run dev
```

Open `/?page=login-otp.ftl` (any Keycloak page id), with `&overrides=<url-encoded JSON>` to change the mock
context. `npm run gen` builds from the pinned tokens (`tokens/`, `hack/sync-tokens.sh` to move the pin); `npm run gen:fixture`
builds from the test fixture instead (sentinel values in a green family, not the portal's), which the unit tests use.

## What CI checks

- `lint`: docs conformance, workflow pinning, the pinned tokens (`npm run check:tokens`), typecheck, eslint,
  prettier, unit tests.
- `e2e`: builds the theme jar and the image, asserts its build options against `kc.sh show-config`, starts it
  as the operator does against Postgres and a mail sink, and drives it with a browser; the screenshots of every
  page at 1280×800 and 520×680, light and dark, are the `screenshots` artifact.
