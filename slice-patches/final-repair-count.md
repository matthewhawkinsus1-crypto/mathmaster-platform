# final-repair-count.patch

From lane `claude/lane-ci-repair`, 22 December 2026, for Q229 (owner's yes relayed by the
integrator). The design note is section 5 of `docs/handoffs/lanes/ci-repair.md`. Nothing here is
applied to main or deployed.

| | |
| --- | --- |
| Base commit | `3c11bfcefb1f3108f362378d71496c258b475c64` (main, the merge of #917) |
| Base tree | `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b` |
| Tree after | `15c22da0faff8056a9bd9554b8a359ac7788cc80` |
| sha256 of the patch | `01591f3b2e02bd0924aba4e186d308ea3e11d2b944584262d9430d3129b4c872` |

Apply and check:

```
sha256sum slice-patches/final-repair-count.patch
git checkout 3c11bfcefb1f3108f362378d71496c258b475c64
git apply --index slice-patches/final-repair-count.patch
git write-tree          # 15c22da0faff8056a9bd9554b8a359ac7788cc80
```

It changes a Cloud Function (`ensureLiveChallengeFinalStandings`), so it does nothing in real
classes until Functions are deployed, which is the owner's call. It is independent of
`ci-repair-queue.patch`; the two touch no file in common.

## What it does

Each repair of a missing final standing on the Live Challenge student screen writes one line to
the Functions log, `liveChallenge.finalRepair`:

```
{ roomId, step: "asked", role: "student" | "teacher", outcome: "existing" | "repaired" | "not-finished" | "no-result" | "unbuildable" }
{ roomId, step: "read",  role: "student", applied: true | false }
```

| Count asked for | How to read it from the log |
| --- | --- |
| asked | lines with `step: "asked"` (logged by the server inside the call the screen already makes) |
| read | lines with `step: "read"` (the screen reports once, after its read) |
| applied | lines with `step: "read"` and `applied: true` |
| lostFinals | **cannot be counted in a real class**: a lost delivery is not seen by anyone. The nearest real figure is `step: "asked"`, `role: "student"`, `outcome: "existing"`: the server held the final and the screen did not. |

A line holds the room id (the operations lines `liveChallenge.serverFinish` and
`liveChallenge.serverClose` already log it), the step, the role and the outcome. No student id,
class id, name, score or place. Nothing is written to Firestore. No new function and no rule
change: the "read" report is one more call to the same callable with `repairStep: "read"`, behind
the same sign-in and assignment checks, and it returns before the room is read.

For a student nothing visible changes. A failed report is dropped and the screen is unaffected.

## Files (7; 258 lines added, 7 removed)

- `src/platform/liveChallenge/challengeFinalRepair.js`: optional `report`, called once after the read.
- `src/components/liveChallenge/LiveChallengeStudent.jsx`: wires `report` (2 lines).
- `functions/shared/liveChallengeFinalRepairCount.mjs` (new): builds the log line; pure.
- `functions/liveChallengeFunctions.js`: logs "asked" with its outcome; accepts the "read" report.
- `tests/integration/support/liveChallengeSimStudent.mjs`: the simulated student sends the same report.
- `tests/platform/liveChallengeFinalStandingsRepair.test.mjs`, `tests/platform/liveChallengeFinalRepairCount.test.mjs` (new).

## First-load bytes

Measured with `npm run budget:exact -- --report`, built with and without the patch:

- **First load: 0 bytes added.** Sign-in 133.7 KB and student home 691.0 KB gzip, the same both
  ways; teacher home 802.1 and 802.0 KB (build noise, not this patch).
- The change lands in the lazy `LiveChallengeStudent` chunk, loaded when a challenge opens:
  115.11 to 115.31 kB raw, 35.65 to 35.71 kB gzip (+0.20 kB raw, +0.06 kB gzip).
- One caveat, true of any change to that screen: 38 first-load files (about 345 KB gzip) get new
  hashed names because they point at the changed chunk, so a returning user downloads them once
  more after the deploy.
- If even that is unwanted, a server-only variant (count "asked" only, drop the screen's report)
  adds no client bytes and renames nothing, but loses "read" and "applied".

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `15c22da0f…` |
| `npm run lint` | passed |
| `npm run test:platform` | 22,114 tests: 22,110 pass, 3 skipped, 1 fail. The failure is `testsAffected` "over past pull requests…", which fails the same on the untouched base here (shallow clone); not this patch. |
| Tool tests (`tests/tools/*.test.mjs`) | 2,029 tests, none failed (1 skipped) |
| `npm run test:line-graph-launch:emulator` | 4 of 4 passed, against the Firestore emulator |
| `npm run test:live-challenge-launch:emulator` | 11 of 11 passed; its output shows the two real lines, `step: "asked"`, `outcome: "existing"` then `step: "read"`, `applied: true`, for the final the harness withholds |
| Mutations | 7 changes to the patched code, each turned at least one test red |

Not run: rules tests (no rule changes), browser workflows, a deployed function. The log line has
been seen only from the emulator harness, never from production.
