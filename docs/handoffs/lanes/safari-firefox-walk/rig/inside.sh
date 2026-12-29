#!/usr/bin/env bash
# Runs inside the sealed network (start.sh starts it).
RIG=$(cd "$(dirname "$0")" && pwd); . "$RIG/clean.sh"; cd "$RIG_TREE" || exit 1
echo $$ > "$RIG_WORK/pids"; also() { "$@" & echo $! >> "$RIG_WORK/pids"; }
also node "$RIG/proxy.cjs"; also node "$RIG/serve.mjs" "$RIG_WORK/app" 5410 index.html > /dev/null
[ -d "$RIG_WORK/school" ] && also node "$RIG/serve.mjs" "$RIG_WORK/school" 5420 tests/browser/teacherWorkflow/index.html > /dev/null
# The preview, by its own command, from its own checkout: it builds itself, then listens.
if [ -n "${PREVIEW:-}" ]; then ( cd "$RIG_SCHOOL_TREE" && echo "$BASHPID" >> "$RIG_WORK/pids" && PORT=5430 HOST=127.0.0.1 CLOUD_SHELL= exec node scripts/demo-school.mjs --new-student-view ) > "$RIG_WORK/logs/preview.log" 2>&1 & fi
if [ -n "${DRIVERS:-}" ]; then also node_modules/.bin/vite --config "$RIG/school.dev.config.mjs" > "$RIG_WORK/logs/vite-school.log" 2>&1; also node_modules/.bin/vite --config "$RIG/school2.dev.config.mjs" > "$RIG_WORK/logs/vite-school2.log" 2>&1; also node_modules/.bin/vite --config "$RIG/plain.vite.config.mjs" > "$RIG_WORK/logs/vite-plain.log" 2>&1; also node_modules/.bin/vite --config "$RIG/stubbed.vite.config.mjs" > "$RIG_WORK/logs/vite-stubbed.log" 2>&1; fi
export GOOGLE_CLOUD_PROJECT=demo-browser-walk FIREBASE_CLI_DISABLE_UPDATE_CHECK=1
# The emulators, and nothing else of the rig, know the made-up administrator seed.mjs signs in as (administrator.cjs).
export RIG_ADMINISTRATOR=made-up NODE_OPTIONS="$NODE_OPTIONS --require $RIG/administrator.cjs"
exec node node_modules/.bin/firebase emulators:start --only auth,firestore,functions --project demo-browser-walk --config firebase.local-rig.json
