# krateo-keycloak-theme

## What is this

The `krateo` Keycloak theme and the Keycloak image that ships it. The login pages and the emails look like
the Krateo portal's own sign-in: a 400px card on the plain background, the violet-to-blue band carrying the
logo, Syne titles, 32px controls, light and dark from the visitor's own colour scheme. Built with
[Keycloakify](https://www.keycloakify.dev) 11 and antd 6, themed by the portal's own antd overrides, and
packaged as `ghcr.io/krateo-blueprints/krateo-keycloak`, a Keycloak 26.8.3 image augmented at build time so
the Keycloak Operator starts it with `--optimized`.

The design tokens are never copied into this repository by hand: they are the frontend's, published with each
frontend release and pinned here with checksums ([docs/tokens.md](docs/tokens.md)).

## Install

Point the Keycloak custom resource at the image and set the realm's themes:

```console
$ helm upgrade --install keycloak oci://ghcr.io/krateo-blueprints/charts/krateo-keycloak-blueprint \
    --set keycloak.image=ghcr.io/krateo-blueprints/krateo-keycloak:26.8.3-0.4.0
```

Then set the realm's `loginTheme` and `emailTheme` to `krateo`. A Keycloak that serves under a path prefix
(`http-relative-path`) needs more: see [docs/image.md](docs/image.md).

## Configure

The name shown after "to Krateo PlatformOps": the realm's display name, which the
realm chart sets. Shown only when it is set and differs from the realm's name. See
[docs/configuration.md](docs/configuration.md).

Optional, off by default: a link to the installation's privacy notice on every sign-in page, one address per language
([docs/configuration.md](docs/configuration.md#a-link-to-the-privacy-notice)).

## Languages

English and Italian. The theme shows a language only when the realm lists it: set `internationalizationEnabled: true` and `supportedLocales` (for example `en`, `it`), and `defaultLocale` for people whose browser asks for none of them. With nothing set the pages and mails stay English, whatever the browser asks for. A language the realm lists that this theme has no texts for shows Keycloak's own wording for Keycloak's keys and English for the theme's. To add a language: the same keys under `withCustomTranslations` in `src/login/i18n.ts`, a `messages_<language>.properties` and the `locales` line in `email/`; `npm test` refuses a missing or extra key and an apostrophe a message format would eat (use the typographic ’ in Italian and any language with many apostrophes).

A mail asked for by an administrator for someone who never signed in (an invitation) is in the account's own `locale` when it has one, otherwise in the realm's `defaultLocale`; the language of the administrator's browser is not used.

## Examples

- [examples/keycloak-operator](examples/keycloak-operator/README.md): a Keycloak custom resource running the image.

## Docs

The bundle starts at [docs/index.md](docs/index.md).

## Develop & release

```console
$ npm ci
$ npm run gen           # generate from the pinned tokens (docs/tokens.md)
$ npm run dev           # then open /?page=login.ftl
$ npm test && npm run lint && npm run typecheck
```

`npm run build:theme` needs Java and Maven (CI has them); the image and the e2e run in GitHub Actions only.
A plain-semver tag on `main` publishes the image: [docs/release.md](docs/release.md).
