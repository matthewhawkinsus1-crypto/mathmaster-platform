#!/bin/sh
# Runs a command in a network with only the loopback address, and with no proxy or cloud settings: nothing in it can reach a real host.
#   inside.sh <command...>
# Every browser in it draws in CI's fonts (tests/browser/support/ciFonts.conf); it refuses to run if it cannot.
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy JAVA_TOOL_OPTIONS NODE_OPTIONS GOOGLE_APPLICATION_CREDENTIALS CLOUDSDK_AUTH_ACCESS_TOKEN CLOUDSDK_PROXY_PORT GH_TOKEN GITHUB_TOKEN
FONTCONFIG_FILE="$(cd "$(dirname "$0")/../../../../.." && pwd)/tests/browser/support/ciFonts.conf"
export FONTCONFIG_FILE
for name in system-ui sans-serif "Segoe UI"; do
  drawn="$([ -f "$FONTCONFIG_FILE" ] && fc-match -f '%{family}' "$name")"
  [ "$drawn" = "DejaVu Sans" ] || { echo "REFUSED: $name would be drawn in '$drawn', not CI's DejaVu Sans" >&2; exit 97; }
done
echo "font: CI's (ciFonts.conf), $(date -u +%H:%M:%S) UTC" >&2
export FIREBASE_CLI_DISABLE_UPDATE_CHECK=1 TZ=America/Chicago
exec unshare -n python3 "$(dirname "$0")/netns.py" "$@"
