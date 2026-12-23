#!/bin/sh
# Emulators (rules + functions of <checkout>), the app on 8090, the two-teacher walk.
#   sh run.sh <checkout> <shotsDir> <firebase binary>     <checkout>: a clean checkout of main, npm ci'd in . and functions/
set -e
co=$(cd "$1" && pwd); out=$2; fb=$3; here=$(cd "$(dirname "$0")" && pwd)
cp "$here/firebase.emu.json" "$co/firebase.emu.json"
(cd "$co" && node scripts/build-ccmr-v2-1-production-release.mjs --write >/dev/null && node scripts/sync-functions-weekly-planner.mjs >/dev/null && node scripts/sync-functions-teams-sync.mjs >/dev/null)
(cd "$co" && exec "$fb" emulators:start --project demo-walk --config firebase.emu.json >"$out.emulators.log" 2>&1) & emu=$!
node "$here/serve-emu.mjs" "$co" 8090 >"$out.app.log" 2>&1 & app=$!
trap 'kill $emu $app 2>/dev/null' EXIT
for i in $(seq 1 90); do grep -q "All emulators ready" "$out.emulators.log" && break; sleep 2; done
node "$here/seed.mjs" "$co"
node "$here/teachers.mjs" "$co" "$out"
node "$here/rigor.mjs" "$co" "$out"
