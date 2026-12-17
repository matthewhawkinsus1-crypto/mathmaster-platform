# The rules promotion, rehearsed: what the cut is, and what it will meet

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-17. **For:** the lead. **By:** the rules lane. **Status: a rehearsal. There is no head to merge, no patch filed and no branch pushed.** The cut was made in a scratch worktree, measured, and thrown away. The real cut is made about Monday 11 January (Path 3), on the `main` of that day, the day before its own release. This page is what to expect then.

**Goes with:** `docs/plans/2026-12-17-rules-promotion-slice-proposal.md` (the design).

## What it was cut on

`main` `95d3880e8`, then the roles lane's two patches from `3e1591b1c` on `claude/lane-roles-district-admins`: `A1.patch`, then `R.patch` (district administrators; R changes both rules files, 235 lines each).

**The first finding is about that base, not about the promotion.** `A1.patch` is cut on `a35d81551`; `main` has since taken slice N (#805). On `95d3880e8`:
- `git am` of `A1.patch` fails. With `--3way` it stops on one file, `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: N and A1 each add a line at the same place. For the rehearsal both lines were kept. Nothing else of A1 conflicts, and `R.patch` then applies cleanly.
- So the roles lane re-cuts A1 on a `main` that has N before it is opened. That is theirs; it is noted here because the promotion comes after R.

On that base, before any promotion, the three isolation tables (flag absent, off, on) and the manifest regenerate with no difference. With R the table is 12,960 requests (a district administrator is one more kind of person), up from 10,530.

## What the cut is

Three steps, in this order, each done by a command and not by hand.

1. **`firestore.rules` takes the draft's text.** The draft-only comment is three lines, not two as the proposal says: a blank comment line and the two lines "A DRAFT FOR REVIEW: not to be merged or deployed until the lead has read it and the design's step 1 is met". With those three removed (lines 116 to 118 of the draft on this base), `diff` of the draft before and `firestore.rules` after shows exactly those three lines and nothing else. **This is the byte comparison the lead asked for in the gate, and it holds.** `firestore.rules` changes by 371 lines added and 211 removed, to 2,974 lines.
2. **The draft file is deleted.**
3. **Every script and test that names the draft reads `firestore.rules`.** 22 files under `scripts/` and `tests/` name it on this base: the 20 on `main` `95d3880e8` (N's `tests/rules/browserCarriesDistrictRules.test.mjs` and `queriesAskByDistrict.test.mjs` among them) and the two R brings, `tests/platform/districtAdminRules.test.mjs` and `tests/rules/districtAdminRules.test.mjs`. For the rehearsal the name was replaced mechanically in all 22. 20 documents name it too and were left alone, as the proposal's section 1a sorts them.

The whole rehearsal cut: 24 files, 403 lines added, 3,220 removed (the draft file is most of the removal).

## What was run on it, and what came out

| Check | Result |
| --- | --- |
| The byte comparison (step 1) | Holds: three comment lines, nothing else |
| The isolation table, **no flag document**, dry | **No difference** from `tests/rules/districtIsolationMatrix.expected.json`. The promoted file with no flag decides all 12,960 requests as today's rules do |
| The same, **flag `false`** | **No difference** |
| The same, **flag `true`** | **No difference** from the enforced table |
| The manifest (`scripts/district-rules-draft-manifest.mjs`) | No difference |
| The sorted permissions (`scripts/list-rules-permissions.mjs`, before and after) | 256 statements both times; **no statement changed kind** (128 nobody, 84 mixed, 24 owner-tied, 20 role-wide). The page is regenerated only because line numbers and wording move |
| `tests/firestore-rules.test.mjs` | **258 of 258** |
| `tests/rules/*.test.mjs` | **392 of 393.** The one failure is not the promotion's: see "R and N together" |
| The 69 platform test files that read the rules or their tables | **962 of 971.** Nine fail: the wording tests, below |

Not run: the whole of `npm run test:platform`, lint, the ledger, the callable suites, the builds. The rehearsal was asked for the rules suite and the tables; the rest belongs to the real cut's gate.

## The nine platform tests that fail, and why

The proposal predicted that tests which read a rule's wording would meet statements wrapped in a district check. Nine do. None shows a wrong decision; each compares text.

| Test file | What it pins | Kind of fix at the real cut |
| --- | --- | --- |
| `askMyTeacherAnswersBack.test.mjs` | The field list of a question in the rules' text | Re-anchor to behaviour (an emulator case) |
| `attemptSignalsNeverGrade.test.mjs` | That the grade rule's text reads no signal | Re-anchor |
| `caseReviewRulesParity.test.mjs` | The exact `allow read` line | Re-anchor |
| `ccmrPlanServerWiring.test.mjs` | The exact `allow read` line | Re-anchor |
| `feedbackThatTeaches.test.mjs` | Two adjacent lines of the presence rule | Re-anchor |
| `liveSpotlight.test.mjs` | The `allow read` of workspace drafts | Re-anchor |
| `supportEvidenceRulesParity.test.mjs` | The `allow update` line's opening | Re-anchor |
| `districtRulesWorklist.test.mjs` | That the work list's lines are the real rules' own | The work list described what the rules change had to close. After promotion it has closed it: retire the list and this check, or regenerate it as "nothing left". The lead's call |
| `districtAdminRules.test.mjs` (R's) | Per-file counts, and "in the draft, a roster row's creator" | Not a wording pin: it names both files and expects different things of each. It needs the roles lane's own rewrite for one file. See below |

Seven re-anchorings, each mutation-checked, are the slice's main labour, as the proposal said. The number is the same nine as at `6d331cc7`, but not the same nine: R's test and the work list are new to it.

## R and N together (a finding for the roles lane and the lead, independent of the promotion)

`tests/rules/browserCarriesDistrictRules.test.mjs` (N's, on `main` since #805), test "switch off, as today: today's write without a district is still accepted, and so is the own district", fails on `main` + A1 + R **before any promotion**, with one line:

`pathHistory (districtAdministrator): {"todayCreate":"refused","ownCreate":"allowed"}`

The test walks every kind of person the isolation matrix has. R adds the district administrator to the matrix. Under R's rules, with the flag off, a district administrator's create of `pathHistory` with no `district` is refused, where the test expects every person's "today" write to be accepted. Either that refusal is R's intent (a district administrator reaches only records of their own district, so a record with none is not theirs) and N's test needs to say so for that one person, or it is not and R's rule needs the case. It was not visible to either lane: R was cut and gated on `a35d81551`, before N was on `main`.

It must be settled when R is re-cut on a `main` that has N, before the promotion, or the promotion's gate starts red for a reason that is not its own.

## What R makes harder for the promotion

1. **Two more tests that are about "both files".** `tests/platform/districtAdminRules.test.mjs` holds expected counts keyed by file name and branches on `file.endsWith('district-draft')`; `tests/rules/districtAdminRules.test.mjs` runs "today", "draft, flag absent" and "draft, flag on". A mechanical rename is wrong for both (the platform one then fails; the rules one passes but runs the same case twice under two names). They need a deliberate rewrite to one file with the flag absent, off and on. **Best done by the roles lane, or with it**, since the expectations are theirs.
2. **R's 235 lines are in both files today.** Whichever of R and the promotion is cut second is cut on the first. The lead has R first, so the promotion simply copies a draft that already has R. Had it been the other way, R would shrink to one file.
3. **The table is larger** (12,960 requests), so each regeneration is slower. Not a difficulty, only time; the three passes were not timed.
4. **The finding above** (R and N together) sits in the promotion's path until it is settled.

Nothing in R changes the design: the byte comparison holds with R in, the three tables hold, no permission changes kind.

## What must be redone at the real cut

Everything; this was a rehearsal on a base that will have moved. In order:

1. Confirm `main` holds R (and A1) re-cut on N, with the finding above settled, and decision 74's `modelingLabDefinitions` rule either in both files or not yet on `main` at all.
2. Find the draft-only comment lines again (do not trust "116 to 118"); write `firestore.rules`; **show the byte comparison**.
3. Delete the draft. Re-point the scripts and tests: list them again with `git grep -l "district-draft"`, since `main` will have more by then.
4. Regenerate, each by its own script: the three tables (expect no difference; any difference stops the cut), the manifest, the sorted permissions page.
5. Rewrite the tests that ran "today and the draft" as one file three ways (the four from the proposal, N's two, R's two).
6. Re-anchor the wording tests (seven on this base; run the suite to find the number that day).
7. Add the two new tests from the proposal: only the boolean `true` turns enforcement on; and no file outside the named history list names the draft.
8. The read-count measurement, in the gate (the lead's ruling).
9. Reword the procedure documents (proposal, section 1a).
10. The whole gate, in a separate worktree: lint, `npm run test:rules`, the ledger, `npm run test:platform`, the function manifest, the text-pinned check.

**An estimate, honestly rough:** steps 2 to 4 took under an hour in the rehearsal. Steps 5 to 7 are the work: about a dozen test rewrites with a mutation check each. A day, with the gate.

## How the rehearsal was done, so it can be repeated

Worktree on `95d3880e8`; `git am --3way` of A1 (keep both lines in the one conflicted document), then of R; the draft's text into `firestore.rules` less its three comment lines; `git rm` of the draft; the draft's name replaced by `firestore.rules` in every file under `scripts/` and `tests/` that had it; the generator dry with no flag, `--flag false` and `--flag true` inside `firebase emulators:exec`; the manifest script; the two rules test commands; `node --test` on the platform files that mention the rules. Emulator only. The worktree and its branch were removed afterwards.
