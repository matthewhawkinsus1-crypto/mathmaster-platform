#!/bin/bash
# wholerun.sh <worktree name>...: one whole run per final head. Resumable: each command,
# and each CI job (run-ci-plan-locally --only <job>), runs once; its exit code is kept in summary.txt.
S=/tmp/claude-0/s/392754375278/scratchpad
step() { # step <label> <command>
  grep -qF "$1 => exit" $out/summary.txt && return
  local start=$(date +%s); local log=$out/$(echo "$1" | tr '/: ' '___').log
  bash -c "$2" > "$log" 2>&1; local code=$?
  echo "$1 => exit $code ($(( $(date +%s) - start ))s)" >> $out/summary.txt
}
for wt in "$@"; do
  cd $S/$wt || exit 1
  out=$S/run-$wt; mkdir -p $out
  [ -f $out/summary.txt ] || echo "$wt head $(git rev-parse HEAD) tree $(git rev-parse HEAD^{tree}) base $(git rev-parse ${BASE:-fb879ab89}) start $(date -u +%FT%TZ)" > $out/summary.txt
  for cmd in "npm run test:platform" "npm run test:rules" "npm run build" "npm run build:firebase"; do step "$cmd" "$cmd"; done
  [ -f $out/jobs.txt ] || node scripts/run-ci-plan-locally.mjs --base ${BASE:-fb879ab89} --list 2>&1 | grep -E '^[a-z0-9-]+/[a-z0-9-]+ ' | awk '{print $1}' | awk '!seen[$0]++' > $out/jobs.txt
  [ -n "$DIRECT_ONLY" ] || while read job; do step "ci $job" "node scripts/run-ci-plan-locally.mjs --base ${BASE:-fb879ab89} --only $job"; done < $out/jobs.txt
  # The emulator journeys whose step the local runner's guard refuses (emulatorTransactions.mjs loads @google-cloud/firestore),
  # run directly as the workflow writes them (student-pass3-emulator-journeys.yml, env PLAYWRIGHT_MODULE=playwright).
  for js in testCycleRichToolQa testCycleLifecycleQa liveChallengeShellQa graphFeatureRushGame lineGraphGame; do
    grep -qE "ci [a-z0-9-]+/[a-z0-9-]+ => exit 1" $out/summary.txt && grep -q "student-pass3-emulator-journeys" $out/jobs.txt && \
      step "direct node tests/browser/$js.mjs" "PLAYWRIGHT_MODULE=playwright node tests/browser/$js.mjs"
  done
  # Steps the local runner's own guard refuses (scripts/lib/ciGuardedSteps.mjs on main 870565b4e says: run them directly),
  # with every later step of those jobs, which the refusal kept from running.
  for cmd in test:path-release:emulator test:identity-repair:emulator test:account-merge:emulator test:district-export-purge:emulator \
    test:district-messaging-switches:emulator test:district-backfill:emulator test:district-settings-copy:emulator test:district-backfill-undo:emulator \
    test:district-settings-read:emulator test:district-readiness:emulator test:unverified-teacher-sign-ins:emulator \
    test:student-purge:emulator test:two-district-rehearsal:emulator test:district-jobs:emulator test:record-district:emulator test:district-records:emulator; do
    step "direct npm run $cmd" "npm run $cmd"
  done
  [ -n "$DIRECT_ONLY" ] || grep -q "^end " $out/summary.txt || { echo "jobs: $(wc -l < $out/jobs.txt)" >> $out/summary.txt; git status --short >> $out/summary.txt; echo "end $(date -u +%FT%TZ)" >> $out/summary.txt; }
done
