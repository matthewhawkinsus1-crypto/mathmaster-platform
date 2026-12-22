#!/usr/bin/env bash
# A teacher's first review note, in the real app on the emulators only.
#   WT=<a checkout with node_modules> LABEL=<name> ./run.sh <scratch directory>
# The build and the page are the 22-write check's (../../switch-on-checks/r3-22-writes).
set -euo pipefail
SRC=$(cd "$(dirname "$0")" && pwd); OUT=${1:?a scratch directory}; : "${WT:?a checkout}" "${LABEL:?a name}"
export WT LABEL; mkdir -p "$OUT/shots"; cp -r "$SRC"/../../switch-on-checks/r3-22-writes/. "$OUT"/; cp "$SRC/drive.cjs" "$OUT/"; cd "$OUT"
ln -sfn "$WT/node_modules" node_modules; cp "$WT/firestore.rules" firestore.rules
SWITCH=shipped node "$WT/node_modules/vite/bin/vite.js" build --config vite.config.mjs
git -C "$WT" rev-parse HEAD
"$WT/node_modules/.bin/firebase" --config firebase.json emulators:exec --only firestore,auth --project demo-r3-writes "node drive.cjs"
