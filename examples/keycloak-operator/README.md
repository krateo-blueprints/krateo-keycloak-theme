---
type: Example
title: krateo-keycloak-theme — Keycloak operator example
description: A Keycloak custom resource that runs the krateo-keycloak image and sets the installation name shown on the pages.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [example, operator]
timestamp: 2026-12-12T00:00:00Z
---

# Keycloak operator

[keycloak.yaml](keycloak.yaml) runs the image under the Keycloak Operator.

- `spec.image` is the image; a custom image makes the operator pass `--optimized`.
- `spec.db.vendor: postgres` and the other `spec` fields shown are runtime options the operator passes as `KC_*`
  variables. The image already carries `db=postgres`, `health-enabled` and `metrics-enabled`
  ([docs/image.md](../../docs/image.md)).
- `KRATEO_INSTALLATION_NAME` is set on the pod template (`spec.unsupported.podTemplate`, the operator's way to add
  an environment variable). Leave it out and the name is left out of the pages and emails.
- Do not set `http-relative-path` in `additionalOptions` with this image: it is a build-time option and is ignored
  ([docs/image.md](../../docs/image.md)).

Then set the realm's `loginTheme` and `emailTheme` to `krateo`.
