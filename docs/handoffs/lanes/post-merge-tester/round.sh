#!/bin/sh
# One round: fresh main, the screen walk, then the two-teacher walk on emulators.
#   sh round.sh <repo> <workDir> <commit-ish>      e.g. sh round.sh . /tmp/r2 origin/main
# Results: <workDir>/walk/results.json and <workDir>/teachers/results.json, with pictures.
set -e
repo=$(cd "$1" && pwd); work=$2; ref=$3; here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$work"; work=$(cd "$work" && pwd)
sh "$here/overlay.sh" "$repo" "$work/demo" "$ref"
git -C "$repo" worktree add -q --detach "$work/emu" "$ref"
(cd "$work/emu" && npm ci --no-audit --no-fund >/dev/null && cd functions && npm ci --no-audit --no-fund >/dev/null)
node "$here/serve.mjs" "$work/demo" 8080 >"$work/serve-today.log" 2>&1 & a=$!
node "$here/serve.mjs" "$work/demo" 8081 --new >"$work/serve-new.log" 2>&1 & b=$!
(cd "$work/demo" && exec node_modules/.bin/vite --config tests/browser/secureExamNavigation.vite.config.mjs --host 127.0.0.1 --port 8082 --strictPort >"$work/serve-secure.log" 2>&1) & c=$!
trap 'kill $a $b $c 2>/dev/null' EXIT
sleep 30
node "$here/walk.mjs" "$work/demo" "$work/walk" | tee "$work/walk.log"
sh "$here/emu/run.sh" "$work/emu" "$work/teachers" "$work/emu/node_modules/.bin/firebase" | tee "$work/teachers.log"
