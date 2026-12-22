#!/usr/bin/env bash
# The 22 browser writes with BROWSER_CARRIES_DISTRICT on, against the emulators only
# (project demo-r3-writes, ports 18080/19099/14400/14500/15301/15302).
#   WT=<a checkout of R3 with node_modules and functions/node_modules> ./run.sh <scratch directory>
set -euo pipefail
SRC=$(cd "$(dirname "$0")" && pwd); OUT=${1:?a scratch directory}; : "${WT:?a checkout of R3}"
export WT; mkdir -p "$OUT"; cp -r "$SRC"/. "$OUT"/; cd "$OUT"
ln -sfn "$WT/node_modules" node_modules
cp "$WT/firestore.rules" firestore.rules
node makeLesson.mjs lesson.json
VITE="$WT/node_modules/vite/bin/vite.js"
if [ -z "${SKIP_BUILD:-}" ]; then
  SWITCH=shipped node "$VITE" build --config vite.config.mjs
  SWITCH=off node "$VITE" build --config vite.config.mjs
fi
git -C "$WT" rev-parse HEAD
"$WT/node_modules/.bin/firebase" --config firebase.json emulators:exec --only firestore,auth --project demo-r3-writes "node drive.cjs"
