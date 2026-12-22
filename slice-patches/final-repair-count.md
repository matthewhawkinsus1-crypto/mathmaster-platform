# final-repair-count.patch (second cut)

From lane `claude/lane-ci-repair`, 22 December 2026, for Q229 (owner's yes relayed by the
integrator). The design note is section 5 of `docs/handoffs/lanes/ci-repair.md`. Nothing here is
applied to main or deployed.

This cut replaces the first (sha256 `01591f3b…`, tree `15c22da0f…`) after audit eleven's one
change: the switch-ledger records were missing. The code and tests are byte for byte the first
cut's; this cut adds the twelve records and the lane's ledger notes.

| | |
| --- | --- |
| Base commit | `3c11bfcefb1f3108f362378d71496c258b475c64` (main, the merge of #917) |
| Base tree | `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b` |
| Tree after | `13287d9736d15b1f6a5ed2640417bee81cd4f82a` |
| sha256 of the patch | `54b8d9e0e03d0d0481d5b532f567410fcd4053bad11dd6697c9005007b5f7c9c` |

Apply and check:

```
sha256sum slice-patches/final-repair-count.patch
git checkout 3c11bfcefb1f3108f362378d71496c258b475c64
git apply --index slice-patches/final-repair-count.patch
git write-tree          # 13287d9736d15b1f6a5ed2640417bee81cd4f82a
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

## Files (12; 306 lines added, 8 removed)

- `src/platform/liveChallenge/challengeFinalRepair.js`: optional `report`, called once after the read.
- `src/components/liveChallenge/LiveChallengeStudent.jsx`: wires `report` (2 lines).
- `functions/shared/liveChallengeFinalRepairCount.mjs` (new): builds the log line; pure.
- `functions/liveChallengeFunctions.js`: logs "asked" with its outcome; accepts the "read" report.
- `tests/integration/support/liveChallengeSimStudent.mjs`: the simulated student sends the same report.
- `tests/platform/liveChallengeFinalStandingsRepair.test.mjs`, `tests/platform/liveChallengeFinalRepairCount.test.mjs` (new).
- Switch ledger: four record files under `docs/plans/switch-ledger/` (twelve hunks, all box (a): owner-approved, Q229; nothing visible changes, and the notes say why it is not (c)) and `docs/plans/switch-ledger/notes/ci-repair-final-repair-count.md`.

## First-load bytes

Measured with `npm run budget:exact -- --report`, built with and without the patch:

- **First load: no file changes in content.** Audit eleven's exact count, which is the one to
  quote: sign-in +5 bytes gzip, student -21, teacher -38, all from renamed files compressing
  differently; the lazy chunk +69 bytes gzip. My own rounded figures follow.
- By my measure, nothing added: Sign-in 133.7 KB and student home 691.0 KB gzip, the same both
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
| Patch applies to a pristine base | yes; tree `13287d973…` |
| `npm run lint` | passed (both cuts) |
| `node scripts/switch-ledger.mjs --base 3c11bfcef --head HEAD` | second cut: exit 0, 12 hunks, all boxed |
| Ledger and repair tests (`switchLedger*`, `liveChallengeFinal*`) | second cut: 36 of 36 |
| `npm run test:platform` | first cut (not re-run on the second, which adds only records and notes): 22,114 tests: 22,110 pass, 3 skipped, 1 fail. The failure is `testsAffected` "over past pull requests…", which fails the same on the untouched base here (shallow clone); not this patch. |
| Tool tests (`tests/tools/*.test.mjs`), first cut | 2,029 tests, none failed (1 skipped) |
| `npm run test:line-graph-launch:emulator`, first cut | 4 of 4 passed, against the Firestore emulator |
| `npm run test:live-challenge-launch:emulator`, first cut | 11 of 11 passed; its output shows the two real lines, `step: "asked"`, `outcome: "existing"` then `step: "read"`, `applied: true`, for the final the harness withholds |
| Mutations | 7 changes to the patched code, each turned at least one test red |

Not run: rules tests (no rule changes), browser workflows, a deployed function. The log line has
been seen only from the emulator harness, never from production.
