# R5-PRE2: three more callables refuse a caller with no district before they write

**Status: GATED GREEN on 2026-12-21 (tree `94b10c42c29889dd64d3d4f5cd813a92d94e126b`); audit four: TAKE, nothing owed (its row `04f31ed6b`). Re-cut on the re-cut R5-PRE, and cut once more the same day for one test fixture (see "The fixture re-cut" below; no line outside one test file changed).**

One commit on R5-PRE. It turns no switch on. With every switch as shipped it changes no call, no answer and no write. It goes after R5-PRE and before R5. It must not be merged without R5-PRE: it calls the option R5-PRE adds (`onlyWhenClaimRequired`).

Made on the integrator's ruling of 2026-12-20 on R5-PRE's finding 5: the callables that R5-PRE's sweep listed by reading as possibly writing before they refuse a caller with no district were each to get a test with `claimRequired` on, and any lasting or visible write was to be fixed the same way as in R5-PRE, as its own commit.

## What it is

| | |
|---|---|
| Base | `main` `e281c2f33` + R5-PRE (the re-cut of 2026-12-21, tree `2beccb705a80e4b2237d5fb43316962082a0c9ce`) |
| Patch | [`R5-PRE2.patch`](R5-PRE2.patch), 10 files |
| sha256 of the patch | `c1adaf5b05e60e764354dce47a98c5bbeddca0428417fecba326a4cb5fa36268` |
| Tree after it | `94b10c42c29889dd64d3d4f5cd813a92d94e126b` |
| Commit, as this lane built it | `b2b5a94d0164feb99792ae92069bc0603c6bd60a` (the id depends on who applies it; the tree is the check) |

To rebuild:

```bash
git checkout --detach e281c2f33
git am --committer-date-is-author-date slice-patches/r5-pre/R5-PRE.patch
git rev-parse HEAD^{tree}    # 2beccb705a80e4b2237d5fb43316962082a0c9ce
git am --committer-date-is-author-date slice-patches/r5-pre2/R5-PRE2.patch
git rev-parse HEAD^{tree}    # 94b10c42c29889dd64d3d4f5cd813a92d94e126b
```

Outside tests and documents it touches three files, eight lines in all: `functions/gradingFunctions.js`, `functions/testCycleFunctions.js` (in each, the helper's name added to an import, and a comment and one call) and `functions/accountsFunctions.js` (a comment and one call). Nothing under `src/`, no rule, no index.

## What was measured

Seven callables were on the list. Three (`setClassStatus`, `setTeacherAccess`, `setAssignmentRepairerAccess`) were already fixed and tested in R5-PRE. The other four were each run with `claimRequired` on, by a caller whose sign-in carries no district label and whose own record names none. Line numbers are of this patch's tree.

| Callable | What landed before the refusal, before this patch | Lasting or visible? | Now |
|---|---|---|---|
| `ingestStudentSubmissions` (`functions/gradingFunctions.js`) | The time the student spent on a question was written to their record (`:1119`). The answer they submitted was not written, and was not refused either: the refusal is caught per answer and answered "retryable" (`:1149`), so the device keeps the answer and sends it again without end. | Yes: a write, and a student whose work never arrives and is never told why. | Refused at `:1092`, after the callable's own two refusals and before anything is read or written. |
| `updateTestCycleAudience` (`functions/testCycleFunctions.js`) | The classes were added to the Test (`:5047`). Each student added on their own was reported "A server error stopped this student being added. Nothing was changed for them; try again." (the refusal caught per student, from `:5058`). | Yes: the Test's classes changed, and the teacher was told of a server error that trying again would not cure. | Refused at `:5044`, after every check and before the first write. |
| `combineStudentAccounts`, finishing a merge already committed (`functions/accountsFunctions.js`) | The retired account's sessions were ended again, its records re-authorised and its answer history copied to the kept account; then the stamp of the line that records all that refused, so no line was written. | Yes, where the first finish had stopped part-way: the copy and the re-authorisation are then new work, done with no record of it. | Refused at `:3895`, after the callable's own refusals and after the dry run's answer, before anything is done again. |
| `oauthCallback` (`functions/classroomFunctions.js`) | The single-use OAuth state was used up (`:483`); the callback was then answered 403 "This account is not assigned to a district." (`:496`, `:499`) before Google was called. No token was exchanged and nothing else was written. | No. A state is used up by any callback that reads it, expired or refused, by design ("a state is used once"); `main` already answers a state naming an unknown district this way and pins it (`tests/platform/districtWrappedOAuthCallback.test.mjs`). The teacher starts the connection again. | Left as it is, and pinned for `claimRequired` by this patch's test. R5-PRE's note that a refusal could come out as `classroomError=token_exchange_failed` did not happen in any run: the refusal comes at `:496`, before the exchange. |

A first merge (not one already committed) by an administrator with no district was also run: it is refused at its stamp before its transaction, with nothing written, as before. So was its dry run: answered as before.

## What a person in the current single district sees change

Nothing. Each of the three calls decides nothing unless `claimRequired` is on (`functions/lib/districtStamp.js`, `refuseUnissuedDistrict`), and it is off in this patch and on `main`.

With R5 on, a person of the current district still sees nothing change, provided what R5's own steps require is true: every sign-in carries the district's label or its record names the district. A caller for whom neither is true is refused by R5 in any case; this patch only makes these three refuse before writing and in the refusal's own words.

## The fixture re-cut (2026-12-21)

The cut before this one (tree `7a9f8799a4475de90a9dc7198d34b6a178314d37`, sha256 `3f898503…62d0`) was never gated or delivered. Its test of `ingestStudentSubmissions` made "a student with no district" by taking the district off the student's roster record only. That holds on `main`, where a student with no label is read from their own record. Over release R2 (the readiness lane's re-cut) a student with no label is given their class's district, so the same student has a district there, and the test failed when this patch was applied over R1 to R4: found by doing exactly that, before any gate.

What changed, in `tests/platform/callerWithoutDistrictWritesNothing.test.mjs` only (22 lines added, 7 removed):

- The student's class names no district either, so nothing says theirs on either base.
- Where release R2 is on the tree, such a student is refused by R2 before the function is reached, in R2's own words ("This student's class is not assigned to a district yet. Ask your teacher."), nothing written. The test reads whether the tree has that refusal (`STUDENT_CLASS_HAS_NO_DISTRICT` in `functions/lib/districtRequest.js`) and expects it there; on this patch's own base it expects this patch's refusal. Both were run: 15 of 15 pass on this tree and 15 of 15 over `main` + R1 to R4 + R5-PRE + this patch.
- With R1 and R2 on and `claimRequired` off, the "work is taken" case now uses the student who carries the label (the one with none is R2's to refuse once it is on the tree).

No file under `functions/` differs between the two cuts (`git diff --stat` between the trees: the one test file), so the 535-run comparison and the ledger below, which read only the code, stand as run on the earlier cut. The fifteen mutations were run again on this tree: fifteen red, the same tests as before.

What this says about the patch over release R2: there, a student reaches `ingestStudentSubmissions` with no district only when their label names a district the platform does not have; one with no label at all is decided by their class first. This patch's refusal in that callable still does its work for the first (a test holds it: with `claimRequired` on, refused, nothing written).

## Proof that nothing changes with the switches as shipped

[`runs.mjs`](runs.mjs) runs the three callables in a checkout and prints everything each run does: the answer, the whole database after, reads and writes counted, the log, the district of every database touch, every call to the sign-in service. It was run on R5-PRE and on this patch, and the two outputs compared by [`compare.py`](compare.py). Result, [`compare.txt`](compare.txt):

- 535 runs: 107 calls (six inputs by five callers, seven by six, seven by five), each under five sets of switches: every switch off; R1 and R2 on; `claimRequired` on with them; and two settings of the pair no release reaches, `claimRequired` on with `requestDistrictFromAccount` off.
- Every switch off: 107 runs, 0 differ in anything.
- R1 and R2 on: 107 runs, 0 differ in anything.
- `claimRequired` on alone: 107 runs, 0 differ. `claimRequired` on with R1 on and `requestDistrictFromAccount` off: 107 runs, 0 differ. In that pair the three ask nothing (`refuseUnissuedDistrict` decides nothing while `requestDistrictFromAccount` is off), so a caller with no district is answered part-way exactly as on R5-PRE and on `main`. That is what the integrator asked to be checked; a test pins it.
- `claimRequired` on, with R1 and R2 on: 18 of 107 differ, all of them a caller with no district, or with a label naming a district the platform does not have, now refused first: eight of `ingestStudentSubmissions`, eight of `updateTestCycleAudience`, two of `combineStudentAccounts` (same refusal as before, three fewer reads, the sessions not ended again).

Two of the eighteen change what the caller is told and wrote nothing before: a student with no district who sends only an answer the server cannot read, and a teacher with no district who adds only a class that already has the Test. Both were answered before; both are now refused with the district's words. That is R5's own rule for such a caller, reached a few lines earlier.

**The switch ledger** (`npm run ledger:switches`): exit 0 against `main` with R5-PRE beneath ([`ledger-on-main.txt`](ledger-on-main.txt): 20 hunks in 5 files, (b) 15, (c) 5) and exit 0 against R5-PRE alone ([`ledger-on-r5-pre.txt`](ledger-on-r5-pre.txt): 5 hunks in 3 files, (b) 3, (c) 2); none unexplained, none without a box. The records and the note are in the patch (`docs/plans/switch-ledger/notes/r5-pre2-three-more-refuse-first.md`). The merge's call has its own comment line so that its ledger key is the same whichever of the two bases it is counted against.

## Tests

`tests/platform/callerWithoutDistrictWritesNothing.test.mjs`, new, 15 tests. For each of the three: refused with `claimRequired` on, nothing written, no write attempted and nothing done to a sign-in account; the work done by a caller of this district with it on or off, and by a caller with no label with it off; the callable's own refusals first, in their own words, under all three sets of switches; and the case left as it is. For `oauthCallback`: the refusal, Google not called, nothing left but the used-up state; and the connection made for a state of this district. One more holds the pair `claimRequired` on with `requestDistrictFromAccount` off: the three ask nothing and answer as before.

`tests/platform/unissuedDistrictRefusedFirst.test.mjs`: the list of who may call the helper, now twelve callers, nine of them only once `claimRequired` is on.

`tests/platform/studentSignInIdNotOnRoster.test.mjs`, one test added (six in all, with the re-cut R5-PRE's fifth): the integrator's condition (ii) on Question 4. See [`../r5-pre/README.md`](../r5-pre/README.md), "Question 4, ruled".

## Mutations

Each was applied to this patch's tree, the named tests run, and the tree restored. All fifteen are red, run on this re-cut's tree. [`mutations.txt`](mutations.txt).

| | Mutation | Red in |
|---|---|---|
| M1 to M3 | Each of the three does not ask first | `callerWithoutDistrictWritesNothing` (2 each), `unissuedDistrictRefusedFirst` (1 each) |
| M4 to M6 | Each asks with `claimRequired` off too | `callerWithoutDistrictWritesNothing` (1 each: the case left as it is) |
| M7, M8 | `ingestStudentSubmissions`, `updateTestCycleAudience` ask before their own refusals | `callerWithoutDistrictWritesNothing` (1 each) |
| M9 | The merge's dry run is refused too | `callerWithoutDistrictWritesNothing` (1) |
| M10 | The merge asks before it requires the reviewed plan | `callerWithoutDistrictWritesNothing` (1) |
| M11 | `oauthCallback` goes on after the district refusal | `callerWithoutDistrictWritesNothing` (1) |
| M12 | A sign-in that succeeds leaves the guess counter | `studentSignInIdNotOnRoster` (1) |
| M13 | A stamped guess refuses when it meets an unstamped counter | `studentSignInIdNotOnRoster` (1) |
| M14 | The unstamped counter is stamped the current district's | `studentSignInIdNotOnRoster` (3) |
| M15 | The three ask with `requestDistrictFromAccount` off too | `callerWithoutDistrictWritesNothing` (1) |

## The gate

Run on tree `94b10c42c29889dd64d3d4f5cd813a92d94e126b`, 2026-12-21, 01:43 to 02:44 UTC, one thing at a time (the platform and tools tests, lint, both builds, the manifest, the ledger, then the emulator suites with nothing else running). The worktree's tree was the same at the end as at the start, with nothing uncommitted.

| Check | Result |
|---|---|
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`; `npm run test:platform` runs the same platform files through `scripts/explain-test-failures.mjs`) | 23,638 tests: 23,634 pass, 0 fail, 4 skipped (two need the emulators, two need git history) |
| Lint (`npm run lint`) | exit 0, 0 errors, 696 warnings; bare `main`: the same |
| `npm run build` | exit 0; 781 files in `dist`, every sha256 the same as `main`'s built with the same build stamp (0 lines differ) |
| First load (`npm run check:first-load`) | exit 0, within baseline: sign-in 133.7 KB in 19 files, student home 690.5 KB in 193, teacher home 801.6 KB in 232; the same as `main` |
| `npm run build:firebase` | exit 0 |
| Functions manifest against `e281c2f33` | 272 functions on both, every definition identical |
| Switch ledger against `main` | exit 0: 20 hunks, none unexplained, none without a box |
| The 35 emulator suites of `.github/workflows/full-platform-suite.yml`, one at a time | 35 of 35 exit 0; 1,488 tests, 1,488 pass, 0 fail |
| Mutations | 15 of 15 red, on this tree |
| The 535-run comparison with R5-PRE | run on the cut before this one, whose code is the same byte for byte |

For the record, on the first cut (tree `aeb76663…`, on the first R5-PRE), before it was stopped for the re-cut: platform and tools tests 23,636 with 0 failing and 4 skipped; lint exit 0; the build's 781 files byte-identical to `main`'s; first load within baseline; the manifest 272 of 272 identical; 16 of 35 emulator suites done, all 16 green.

### NOT RUN

- The 535-run comparison and the ledger against R5-PRE alone, on this exact tree (run on the cut before it; only one test file differs).
- The browser journeys.
- The CI workflow itself.
- Anything against a real Firebase project (emulators only, by rule).
- The whole gate with this patch over the readiness lane's R1 to R4. Over that lane's R4 `82d074fd68` the ledger was exit 0 and the 137 tests nearest the change passed; the whole gate of the combination is run at this lane's restack of R5, on that lane's final heads.

## What is left as it is

1. **With `claimRequired` off, a caller whose label names a district the platform does not have** is still answered part-way by these three: the time written and the answer "retryable"; the class added and the student "a server error"; the merge's sessions ended again and then the refusal. No sign-in the platform issues carries such a label. It is so on `main` with R2 on, and it is pinned as it is in the new test. Refusing first there would change R2's behaviour, which is the readiness lane's patch.
2. **`oauthCallback`**, as the table says.
3. **`ingestStudentSubmissions` is refused before it reads anything.** A student with no district gets "This account is not assigned to a district." for the whole call, and their device keeps every answer it sent. Nothing of theirs is lost on the server or on the device; it arrives once their account has a district.

## The operator's steps

None of its own: it turns nothing on, and with the switches as shipped it does nothing. It reaches production inside whichever release next carries `functions/`, by the ordinary commands (`AGENTS.md:246-247`). It must be on `main`, with R5-PRE, before R5 is released; R5's steps say so.
