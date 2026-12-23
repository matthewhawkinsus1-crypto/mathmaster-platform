#!/usr/bin/env bash
# Starts the emulators and the real app on them; stops both, and removes what it wrote, on Ctrl-C or kill.
#   bash start.sh            # then, in another shell: node school.mjs && node drive.mjs
# Needs java, and npm ci at the root and in functions/. Writes nothing that git would list for long.
set -u
RIG=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$RIG/../../../../.." && pwd); cd "$ROOT"
export LOCAL_ONLY_LOG=${LOCAL_ONLY_LOG:-/tmp/local-rig-node.jsonl}; : > "$LOCAL_ONLY_LOG"
[ -e functions/.secret.local ] && { echo "functions/.secret.local exists: not touching it"; exit 1; }
cleanup() { trap '' EXIT INT TERM; rm -f firebase.local-rig.json functions/.secret.local firestore-debug.log; kill $EMU $VITE 2>/dev/null; wait $EMU $VITE 2>/dev/null; }
trap cleanup EXIT INT TERM
cp "$RIG/firebase.emulators.json" firebase.local-rig.json
for name in GOOGLE_OAUTH_CLIENT_ID GOOGLE_OAUTH_CLIENT_SECRET OPENAI_API_KEY GEMINI_API_KEY; do echo "$name=x"; done > functions/.secret.local
echo "LINK_ENCRYPTION_KEY=$(head -c 32 /dev/zero | base64)" >> functions/.secret.local
# No proxy, no cloud credentials: the emulators get neither, and every Node process of theirs is locked to this machine.
CLEAN=(env -u HTTPS_PROXY -u https_proxy -u HTTP_PROXY -u http_proxy -u GOOGLE_APPLICATION_CREDENTIALS -u CLOUDSDK_AUTH_ACCESS_TOKEN TZ=America/Chicago)
"${CLEAN[@]}" NODE_OPTIONS="--require $RIG/localOnly.cjs" node node_modules/.bin/firebase emulators:start --project demo-first-hour --config firebase.local-rig.json & EMU=$!
"${CLEAN[@]}" VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction node node_modules/.bin/vite --config "$RIG/vite.config.mjs" & VITE=$!
wait -n $EMU $VITE
