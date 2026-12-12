# syntax=docker/dockerfile:1
#
# The Krateo Keycloak image: Keycloak with the `krateo` theme, augmented once at build time so the
# Keycloak Operator can start it with `--optimized` (it does by default for a custom image).
# docs/image.md has the build options and where each comes from.
#
# The base is pinned by digest. To move it: look up the digest of the new tag, change the tag and the
# digest here together, and bump KEYCLOAK_VERSION in .github/workflows (CI refuses a mismatch).
FROM quay.io/keycloak/keycloak:26.6.3@sha256:9b0330756022422149aa6502eb2def8cd47c6e1b000c7c65cdb13e7c0133e992

# The theme jar `keycloakify build` produced (npm run build:theme).
ARG THEME_JAR=dist_keycloak/krateo-keycloak-theme.jar

COPY ${THEME_JAR} /opt/keycloak/providers/krateo-keycloak-theme.jar

# The build-time options, one per line in image/build-options (comments and blank lines skipped).
RUN --mount=type=bind,source=image/build-options,target=/tmp/build-options \
    set -eu; \
    args=""; \
    while IFS= read -r line; do \
      case "$line" in ''|'#'*) continue ;; esac; \
      args="$args --$line"; \
    done < /tmp/build-options; \
    echo "kc.sh build$args"; \
    /opt/keycloak/bin/kc.sh build $args

ARG THEME_VERSION=unknown
LABEL org.opencontainers.image.title="krateo-keycloak" \
      org.opencontainers.image.description="Keycloak 26.6.3 with the Krateo login and email theme, built for the Keycloak Operator (start --optimized)" \
      org.opencontainers.image.source="https://github.com/krateo-blueprints/krateo-keycloak-theme" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.version="${THEME_VERSION}"

# The base image runs as this user already; said here so the image does not read as root.
USER 1000

ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
