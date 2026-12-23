#!/bin/sh
# Runs a command in a network with only the loopback address, and with no proxy or cloud settings: nothing in it can reach a real host.
#   inside.sh <command...>
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy JAVA_TOOL_OPTIONS NODE_OPTIONS GOOGLE_APPLICATION_CREDENTIALS CLOUDSDK_AUTH_ACCESS_TOKEN CLOUDSDK_PROXY_PORT GH_TOKEN GITHUB_TOKEN
export FIREBASE_CLI_DISABLE_UPDATE_CHECK=1 TZ=America/Chicago
exec unshare -n python3 "$(dirname "$0")/netns.py" "$@"
