#!/usr/bin/env bash
# The running Keycloak started from the image's build, not by augmenting again: no "differ" warning (an option set
# at runtime that was built differently, which a custom image's CR cannot change) and no re-augmentation.
set -euo pipefail
logs="$(docker logs keycloak 2>&1)"
if echo "$logs" | grep -Fi "build time options have values that differ"; then
  echo "a build-time option differs between the image and the runtime configuration" >&2
  exit 1
fi
if echo "$logs" | grep -F "Updating the configuration and installing your custom providers"; then
  echo "Keycloak augmented at start: the image was not optimized" >&2
  exit 1
fi
echo "$logs" | grep -F "Profile prod activated" >/dev/null || { echo "Keycloak did not start in production mode" >&2; exit 1; }
echo "started optimized, build-time options unchanged"
