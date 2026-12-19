---
type: Integration
title: krateo-keycloak-theme — the image and its build-time options
description: The Keycloak image's build-time options, the source line of each in the blueprint and the operator, how CI asserts them, and http-relative-path, which differs per installation.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [image, keycloak, operator, build-options]
timestamp: 2026-12-12T00:00:00Z
---

# The image

`ghcr.io/krateo-blueprints/krateo-keycloak:<keycloak version>-<theme version>`, for example `26.6.3-0.1.2` (the last published; the next is on 26.8.3).
The `Dockerfile` starts from `quay.io/keycloak/keycloak:26.8.3` pinned by digest, copies the theme jar into
`/opt/keycloak/providers/`, and runs `kc.sh build` with the options in `image/build-options`.

## Why build-time options matter here

The Keycloak Operator starts a custom image (`spec.image` set) with `--optimized` unless the custom resource says
`startOptimized: false` (operator `KeycloakDeploymentDependentResource`, re-verified at 26.8.3, the `OPTIMIZED_ARG` branch). Its
own guide for custom images (`docs/guides/operator/customizing-keycloak.adoc`, re-verified at 26.8.3) states two consequences:

- "When using the optimized custom image, `health-enabled` and `metrics-enabled` options need to be explicitly set
  in the Containerfile."
- "With custom images, every build time option passed either through a dedicated field or the
  `additionalOptions` is ignored."

So a build-time option the deployment relies on is either baked into the image or lost.

## The options, and where each comes from

| Option | Baked | Source |
| --- | --- | --- |
| `health-enabled` | `true` | The operator's probes are `health/ready`, `health/live` and `health/started` on the management port (`KeycloakDeploymentDependentResource`, the three `withPath(endpoint.relativePath + "health/...")` calls). The blueprint leaves the probes to the operator (`helm/keycloak/templates/keycloak.yaml` sets none). The operator's guide above requires it explicitly. |
| `metrics-enabled` | `true` | The same guide's warning. The blueprint offers it as an extra option (`helm/keycloak/values.yaml`, the `additionalOptions` example at line 52-54; `docs/configuration.md` line 35), which a custom image would ignore. |
| `db` | `postgres` | `helm/keycloak/values.yaml` line 60 (`db.vendor: postgres`), rendered at `helm/keycloak/templates/keycloak.yaml` line 13 as `spec.db.vendor`; the operator maps it to `db` (`KeycloakDistConfigurator.configureDatabase`). |

Everything else the blueprint's custom resource sets is a runtime option and is not baked: `hostname`,
`hostname-strict`, `http-enabled`, `https-*`, `proxy-headers` (`values.yaml` line 49, `xforwarded`), the
`db-url-*`, `db-username`, `db-password` and the `bootstrap-admin-*` secrets.

The operator can also express the build-time options `features`, `features-disabled`, `transaction-xa-enabled`,
`tracing-enabled` and `cache-config-file` through first-class fields. The blueprint renders none of them, so
none is baked. If the blueprint ever does, the same line must be added to `image/build-options`, or the
operator's value is silently ignored.

## What CI asserts

`e2e.yaml` builds the image and runs `hack/check-image-options.sh`, which compares every line of
`image/build-options` with the image's own `kc.sh show-config` and fails on a missing one. It then starts the
image as the operator does (`--verbose start --optimized`, options as `KC_*` variables) and fails if the log shows a
build-time option that differs from the one persisted, or an augmentation at start; the e2e also reads
`health/ready` and `metrics` on the management port.

## Per installation: `http-relative-path` (reported, not guessed)

The blueprint's `keycloak.http.relativePath` renders `http-relative-path` into `spec.additionalOptions`
(`helm/keycloak/templates/keycloak.yaml` lines 61-82). That is a build-time option and it differs per
installation (`/keycloak` behind a path-mode gateway, nothing elsewhere), so it cannot be a line of
`image/build-options`. With this image the operator starts `--optimized`, ignores that option, and Keycloak serves
at the root while the operator's probes (which read the same option from the custom resource) and the gateway
expect the prefix.

The image is therefore built for the **root path**, and there are no per-prefix images. The fix belongs to the
blueprint: when `keycloak.http.relativePath` is set, it renders `startOptimized: false` for a custom image (the operator
then runs `start`, which re-augments with the custom resource's options at every pod start, a slower start); root-path
installs keep the optimized start this image exists for. Until the blueprint does, do not set `relativePath` with this image.
