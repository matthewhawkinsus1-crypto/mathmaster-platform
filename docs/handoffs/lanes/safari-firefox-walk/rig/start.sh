#!/usr/bin/env bash
# ONE RIG FOR EVERY LANE: the real app on the emulators, sealed in, and proved sealed before anything is opened.
#   bash start.sh            builds, starts, seeds, proves; leaves it running and returns. bash start.sh stop   stops it.
#   PREVIEW=1 also runs the coordinators' preview by its OWN command (5430), from RIG_SCHOOL_TREE.
#   SCHOOL=1 also builds and serves the demo school (5420), WITHOUT the preview's stand-ins; DRIVERS=1 also starts the dev servers the drivers use (5188, 5199 plain, 5197 stubbed).
# Needs: root (unshare), java, npm ci at the root and in functions/, and the Firestore emulator already downloaded
# (npx firebase setup:emulators:firestore). Writes $RIG_WORK (default /tmp/mathmaster-rig) and, in the checkout,
# only firebase.local-rig.json, removed again by "stop".
set -u
RIG=$(cd "$(dirname "$0")" && pwd); export RIG_TREE=${RIG_TREE:-$(cd "$RIG/../../../../.." && pwd)} RIG_WORK=${RIG_WORK:-/tmp/mathmaster-rig}
PIDS=$RIG_WORK/pids; CONFIG=$RIG_TREE/firebase.local-rig.json; mkdir -p "$RIG_WORK/logs"
# Only programs inside a sealed network are ever signalled: a saved number may be another program's after a restart.
ours() { kill -0 "$1" 2>/dev/null && nsenter -t "$1" -n bash "$RIG/sealed.sh" 2>/dev/null; }
stop() { [ -s "$PIDS" ] || return 0; local first; first=$(head -1 "$PIDS"); for p in $(tac "$PIDS"); do ours "$p" && kill -INT "$p" 2>/dev/null; done; for _ in $(seq 20); do ours "$first" || break; sleep 0.5; done; : > "$PIDS"; rm -f "$CONFIG" "$RIG_WORK/proved"; }
stop; [ "${1:-}" = stop ] && exit 0
if [ -n "${PREVIEW:-}" ]; then
  export RIG_SCHOOL_TREE; [ -n "${RIG_SCHOOL_TREE:-}" ] && grep -q -- '--new-student-view' "$RIG_SCHOOL_TREE/scripts/demo-school.mjs" 2>/dev/null || { echo "REFUSED: PREVIEW=1 needs RIG_SCHOOL_TREE=<a checkout of claude/preview-new-student-view>"; exit 1; }
fi
cd "$RIG_TREE" || exit 1; V=node_modules/.bin/vite
VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction $V build --config "$RIG/app.vite.config.mjs" > "$RIG_WORK/logs/build-app.log" 2>&1 & B1=$!
if [ -n "${SCHOOL:-}" ]; then $V build --config "$RIG/school.vite.config.mjs" > "$RIG_WORK/logs/build-school.log" 2>&1 & B2=$!; fi
wait $B1 || { echo "the app did not build: $RIG_WORK/logs/build-app.log"; exit 1; }
[ -n "${SCHOOL:-}" ] && { wait $B2 || { echo "the demo school did not build: $RIG_WORK/logs/build-school.log"; exit 1; }; }
# The live project's key, read from the source: if it is anywhere in what will be served, nothing starts.
KEY=$(grep -oE "apiKey: '[^']+'" src/firebaseApp.js | cut -d"'" -f2)
[ -n "$KEY" ] || { echo "REFUSED: could not read the live key from src/firebaseApp.js, so its absence cannot be checked"; exit 1; }
if grep -rqF "$KEY" "$RIG_WORK/app" $( [ -n "${SCHOOL:-}" ] && echo "$RIG_WORK/school"); then echo "REFUSED: the live project's key is in the build"; exit 1; fi
node -e "
const c=JSON.parse(require('fs').readFileSync('firebase.json'));const f=c.functions.filter((x)=>x.codebase==='default').map(({predeploy,...x})=>x);
const at=(port)=>({host:'127.0.0.1',port});require('fs').writeFileSync('$CONFIG',JSON.stringify({firestore:c.firestore,functions:f,emulators:{auth:at(9399),firestore:{...at(8382),websocketPort:9250},functions:at(5301),hub:at(4401),logging:at(4501),eventarc:at(9299),tasks:at(9499),ui:{enabled:false},singleProjectMode:true}},null,1))"
# Each start has logs of its own; the last ones are kept beside them.
for l in browser node proxy; do f=$RIG_WORK/logs/$l.jsonl; [ -s "$f" ] && mv "$f" "$RIG_WORK/logs/$l.$(date +%s).jsonl"; : > "$f"; done
setsid nohup unshare -n python3 "$RIG/network.py" bash "$RIG/inside.sh" > "$RIG_WORK/logs/emulators.log" 2>&1 < /dev/null &
for _ in $(seq 90); do grep -q "All emulators ready" "$RIG_WORK/logs/emulators.log" && break; grep -qE "network.py:|shutting down|Could not start" "$RIG_WORK/logs/emulators.log" && break; sleep 1; done
grep -q "All emulators ready" "$RIG_WORK/logs/emulators.log" || { echo "the emulators did not start: $RIG_WORK/logs/emulators.log"; tail -5 "$RIG_WORK/logs/emulators.log"; exit 1; }
if [ -n "${PREVIEW:-}" ]; then
  for _ in $(seq 240); do grep -q "The demo school is running" "$RIG_WORK/logs/preview.log" && break; sleep 1; done
  grep -q "The demo school is running" "$RIG_WORK/logs/preview.log" || { echo "the preview did not start: $RIG_WORK/logs/preview.log"; tail -5 "$RIG_WORK/logs/preview.log"; exit 1; }
  if grep -rqF "$KEY" "$RIG_SCHOOL_TREE/dist-demo-school"; then echo "REFUSED: the live project's key is in the preview's build"; stop; exit 1; fi
  echo "ok   the preview is up, by its own command, at $(git -C "$RIG_SCHOOL_TREE" rev-parse --short=9 HEAD): http://127.0.0.1:5430/"
fi
# in.sh, shown to refuse: a saved number that is a live program on the REAL network (this shell). The command must not run.
FAKE=$(mktemp -d "$RIG_WORK/fake-XXXX"); echo $$ > "$FAKE/pids"; mkdir "$FAKE/logs"
if RIG_WORK=$FAKE bash "$RIG/in.sh" touch "$FAKE/it-ran" 2>/dev/null || [ -e "$FAKE/it-ran" ]; then echo "FAIL in.sh ran a command on the real network. Do not use the rig."; exit 1; fi
echo "ok   in.sh refuses a saved number that is not in the sealed network"
"$RIG/in.sh" node "$RIG/seed.mjs" && "$RIG/in.sh" node "$RIG/prove.mjs"
