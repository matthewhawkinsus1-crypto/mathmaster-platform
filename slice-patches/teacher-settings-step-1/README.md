# Teacher settings, step 1: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-1.md`. Everything is behind `TEACHING_SETTINGS`, which is off. This is the fourth cut. It replaces `02bb0bd3cf09` (before audit eight), `0ebdd183a6a3` and `6456e4075f00` (before the Warm-Up fix, and before one line in the CI plan).

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `07714767a9ef` with `slice-patches/warmup-opens-at-zero/01`) | | `dacec77c59e276e9d264c17c3f5476febc696f69` |
| `01-teacher-settings-step-1.patch` | `3014b74f2a006bc2866677b6ebca2386016c0d17f6a566eb09cd74ad5a714e58` | `850446ed32b8973a893c593e7179d3cff2557eee` |

The tree is `git write-tree` after `git apply --index`.

## New since the cut that was audited

1. **No setting reaches a lesson with a Test.** Assignment Review opens it with today's dates and minutes, so Corrections and the Retest end as they do today. The teacher can still change them there. The settings page says in one line that Tests keep their own dates. The test tries every setting at each end of what it allows.
2. **No save leaves a class without sections.** A save or an undo is judged on the levels together, for each of the teacher's classes, and the refusal names the class. Choices stored that way all the same (a class that came from another teacher) give today's four sections, and stop no other change.
3. **"Warm-Up opens before class" may be 0**, "as class starts". The Warm-Up patch keeps a 0.

**The other settings, looked through for the same reach:** in Assignment Review, none reaches a lesson with a Test now. In Create and Assign, the Test section's three settings (on, questions, version) still fill the request the teacher copies out. They set no date and no window, so they are left.

## Results on the end tree

| Check | Result |
|---|---|
| `npm run test:platform` | exit 0: 24,647 tests, 24,643 pass, 4 skipped (none of them new), 0 fail |
| Emulator: callable isolation | exit 0: 5 pass, 0 fail |
| Browser, switch on (`startingValuesJourneys.mjs`): laptop 1366 light, phone 390 dark, both teacher views | exit 0: 102 checks, 0 findings |
| Switch ledger; lint | 0, measured from `07714767a9ef` over the Warm-Up fix and this together; exit 0. Measured from `dacec77c59e2` it exits 1: if the Warm-Up fix lands alone first, the record of `workspaceAssignmentActions.js` +876 has to be cut again. Every hunk is box b, but the one beside the Warm-Up fix's line, which is that fix's d |
| Build, switch off | All 825 files are byte for byte the base's |
| Broken on purpose, the new parts | 8 of 8 caught |

From the first cut, not run again because no rule or record path changed: `npm run test:rules` (495 pass), district export and purge (6), account merge (16).

## First load, gzip bytes

The built files are the base's, so nothing grows: sign-in 137,462; Student Home 665,669; Teacher Home 784,136. With the switch **on** it was not measured.

**Not run:** `npm run build:firebase`, the other browser journeys, and the rest of `tests/integration`.

**Tables regenerated because a callable and four record paths are new:** callable isolation, touched before refusing, the two district isolation matrices, the rules permissions, the data map. In the two isolation tables and the matrices, only new rows were added; no existing row changed.
