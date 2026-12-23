# This lane's folder

`STATUS.md` says where every patch stands. The findings are one level up, in `review-student-chromebook-day.md`. `rig/README.md` starts the emulators.

## For the integrator: workflow lines this lane may not add

`.github` is the integrator's. Both go into `.github/workflows/student-runtime-browser-gates.yml`, right after the step "Moving through a secure test"
(`node tests/browser/secureExamNavigation.mjs`; line 688 on `main` `870b3d781`), in the same job. Each starts its own page server, needs no
emulator, and exits 1 on any finding.

**With `TEST-TIME-WARNING-WORDS` (Q215).** It fails on `main` without the patch, 2 of its 3 checks:

```yaml
      - name: What a secure test says before its time ends
        if: ${{ !cancelled() }}
        env:
          PLAYWRIGHT_MODULE: playwright
        run: node tests/browser/secureTimeWarning.mjs
```

**With `LATE-TEST-ANSWERS-4-STUDENT-WORDS`, or 3 if it lands first:**

```yaml
      - name: An answer that misses the end of a secure test
        if: ${{ !cancelled() }}
        env:
          PLAYWRIGHT_MODULE: playwright
        run: node tests/browser/secureLateAnswer.mjs
```

**And so that a change to a check runs it:** `scripts/lib/ciAreas.mjs`, in the list `'student-runtime-browser-gates'`, beside
`'tests/browser/secureExamNavigation*',` (line 418 on `870b3d781`):

```js
    'tests/browser/secureTimeWarning*',
    'tests/browser/secureLateAnswer*',
    // What the start's reply adds: secureLateAnswer's stand-in server says exactly this.
    'tests/fixtures/lateTestAnswerReplies.mjs',
```

The job's own comment ("About 13 minutes") grows by about a minute for each check at most. Neither has been run on GitHub's machines.

## Late Test answers, in one sentence

A late answer is never graded and MathMaster cannot tell when it was typed; the teacher decides.

## Owed to the data map

`docs/commercial/data-map.md`, the row for `examSessions`, does not yet say that a session can carry `hasLateAnswer`. The row is generated from
`scripts/lib/districtDataMapNotes.mjs` line 410, which this lane may not change without a yes. The sentence asked for: "One student's secure exam or
practice test sitting: status, timing, responses, violation count and score summary; and, only where the late Test answers switch is
on, whether an answer arrived after its time ran out."
