#!/bin/bash
# sv0driver.sh: slice 0's changed driver, once end to end, on wt-SV-0 (fb879ab89 + SV-0), after the direct steps.
S=${S:-/tmp/student-view-runs}
while ! grep -q "direct npm run test:district-records:emulator => exit" $S/run-wt-SV-0/summary.txt; do sleep 20; done
pkill -f "wholerun.sh" ; sleep 2; pkill -f "cloud-firestore-emulator"; sleep 2
cd $S/wt-SV-0 || exit 1
OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs > $S/sv0-driver-build.log 2>&1 || { echo "build failed"; exit 1; }
node scripts/serve-static-spa.mjs dist-harness/runtime 5303 > $S/sv0-serve.log 2>&1 & srv=$!
sleep 3
PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime DEVICES=chromebook,phone,phone-360,phone-430 MODES=timing RUNS=1 \
  node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs > $S/sv0-driver.log 2>&1; code=$?
kill $srv
echo "driver exit $code"
