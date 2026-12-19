#!/usr/bin/env bash
# Rerun the R4 role-wide-lists check (emulators only: demo-r4-check, firestore 18180, auth 19199, hub 14410, logging 14510;
# pages on 15401/15402, fake callables on 15409). Usage: run.sh [full|explore]
set -euo pipefail
HERE=/tmp/claude-0/s/014434138360/scratchpad/r4-check
WT=/tmp/claude-0/s/014434138360/scratchpad/wt-r4
[ "${SKIP_BUILD:-}" = 1 ] || "$HERE/build.sh" > "$HERE/build.log" 2>&1
cp "$WT/firestore.rules" "$HERE/firestore.rules"
sha256sum "$WT/firestore.rules" "$HERE/firestore.rules"
cd "$WT"
npx firebase --config "$HERE/firebase.r4.json" emulators:exec --only firestore,auth --project demo-r4-check "node $HERE/drive.cjs ${1:-full}"
node "$HERE/report.cjs" "${1:-full}"
