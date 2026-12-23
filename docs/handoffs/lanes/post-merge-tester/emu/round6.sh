#!/bin/sh
# Emulators and app as run.sh, seeded, and left running until this script is stopped.
#   sh round6.sh <checkout> <logPrefix> <firebase binary>
co=$(cd "$1" && pwd); out=$2; fb=$3; here=$(cd "$(dirname "$0")" && pwd)
cp "$here/firebase.emu.json" "$co/firebase.emu.json"
cd "$co" || exit 1
node scripts/build-ccmr-v2-1-production-release.mjs --write >/dev/null
node scripts/sync-functions-weekly-planner.mjs >/dev/null
node scripts/sync-functions-teams-sync.mjs >/dev/null
"$fb" emulators:start --project demo-walk --config firebase.emu.json >"$out.emulators.log" 2>&1 &
node "$here/serve-emu.mjs" "$co" 8090 >"$out.app.log" 2>&1 &
for i in $(seq 1 90); do grep -q "All emulators ready" "$out.emulators.log" && break; sleep 2; done
node "$here/seed.mjs" "$co"
node "$here/seed-path.mjs" "$co"
echo ready
wait
