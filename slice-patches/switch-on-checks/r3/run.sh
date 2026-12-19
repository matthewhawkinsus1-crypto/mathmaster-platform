#!/usr/bin/env bash
# Rerun the R3 "one district, switch on" check (emulators only, project demo-r3-check, ports 18080/19099/14400/14500).
set -euo pipefail
HERE=/tmp/claude-0/s/014434138360/scratchpad/r3-check
"$HERE/build.sh" > "$HERE/build.log" 2>&1
cp /tmp/claude-0/s/014434138360/scratchpad/wt-r3/firestore.rules "$HERE/firestore.rules"
sha256sum /tmp/claude-0/s/014434138360/scratchpad/wt-r3/firestore.rules "$HERE/firestore.rules"
cd /tmp/claude-0/s/014434138360/scratchpad/wt-r3
npx firebase --config "$HERE/firebase.r3.json" emulators:exec --only firestore,auth --project demo-r3-check "node $HERE/drive.cjs"
