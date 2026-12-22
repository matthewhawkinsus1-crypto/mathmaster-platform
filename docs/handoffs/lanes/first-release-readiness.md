STATE: the district stack is open as five draft pull requests marked HOLD (#869–#873, the lead's). Main merged into each head in order, twice (c451f27ec1bf, then ac74496531, the ledger filing): ten merge commits in slice-patches/merges-ac74496/district-stack-merges.bundle, ledger exit 0 on each, the tip's lint, rules and platform green. Rehearsed against #867, #866 and #862; waiting for the lead's word that all three are on main

LATEST ROUND (2026-12-22, main d9b7ad8b57e4): made and gated green, waiting for the integrator to push. Bundle slice-patches/merges-d9b7ad8/district-stack-merges.bundle, sha256 17ac2d9be8ba025f60d361232d1a046c4b0e2cd0fea0cef9bf070c14ee2dbe50. Heads: R1 9f64144e75fa, R2 9a4363af5d8f, R3 882f0d153ca1, R4 dff5b9b0ae8b, claims 630dbeb6e4e1. The 22 browser writes on R3's head: all 22 carry the district (section 7). Details: section 6 of [first-release-readiness-next-round.md](first-release-readiness-next-round.md). The two paragraphs below are the earlier rounds.

FINAL MERGES (2026-12-22, main 09b0271d92, #866 and #862): rebuilt and gated. Bundle slice-patches/merges-09b0271/district-stack-merges.bundle (15 merge commits: c451, ac744 and these five; refs tmp-final-r1 to tmp-final-claims), sha256 c838bfeb0d2a49e8f5c0899ac7a970b63520c7504ba416c1678e1101babee17e. Heads: R1 00f0b7a241, R2 aff9383f66, R3 6b6ae982e4, R4 d4168b07ef, claims 7d8dd99b96. The earlier bundle at this path (sha256 e7416ccf…, heads fbadf9109b to f4cc08dd54) is replaced. Three tests new on main are fixed in the merges: lessonImport (R1's merge), solverRaceStoredPlan and the two lesson import platform files (R2's merge). Gate: ledger, lint and platform green on all five; on the top tip lint, rules, build, build:firebase and all 41 emulator suites green. Main has moved since (#874 to #879); these merges are of 09b0271d92, as ordered. Answers for the release prompts: first-release-readiness-answers-release-prompts.md.

Also: the break calendar's lead questions E and F are answered from the code in [first-release-readiness-questions-e-f.md](first-release-readiness-questions-e-f.md). E: re-rostering may start before R2 once R1 is live; only a first sign-in needs R2 or the claims backfill. F: the night after R2 is R2's own check; R3 does not depend on it in the code. Read only; no test run.

## 2026-12-21, evening: rehearsal against the three coming merges, and the lead's rulings for the real merge

Rehearsed in a throwaway worktree, nothing pushed:
- **#867** (`claude/pr-student-view-1b` `f84288e45e87`, containing main `ac74496531`), merged into the five ac744 merges in order. R1, R2, R3, claims: clean. R4: ledger conflicts only, `src/App.jsx.json` and `src/app/student/studentShellViews.jsx.json`, both sides' rows kept, none filed; ledger exit 0 on all five; lint 0. **A conflict in meaning:** #867 pins `createStudentShellViews` at exactly 36 arguments (`tests/platform/newStudentViewFold.test.mjs:134`, `tests/platform/newStudentViewFrameRoutes.test.mjs:130`); R4 (row 8) adds a 37th, `studentAssignmentsLoadProblem`, behind `QUERIES_ASK_BY_DISTRICT`. Both fail at the merged tip (36 vs 37); 10/10 with 37.
- **#866** (`claude/pr-calculator-techniques` `9f1536c44b7a`) and **#862** (`claude/pr-lesson-import-slice-1` `17f36fbff6a2`), both cut before the filing: both touch district files. #866: `functions/shared/rosterMembership.mjs` (one code conflict with R2: R2's `teachersOfStudent` and #866's `studentsOfClassFilter` added at the same place) and its ledger record, `tests/platform/districtWrappedGrading.test.mjs`, `vite.config.js`. #862: four district platform test files, no code conflict. To be rehearsed again once their lanes update them onto the filed main.

**The lead's rulings (17:35 UTC), for the real merge:**
- **The 36/37 pin, in R4's merge commit:** both assertions go from exactly 36 to exactly 37, nothing else; the message or a comment names the 37th as R4's `studentAssignmentsLoadProblem` (behind `QUERIES_ASK_BY_DISTRICT`), not the new view's. A pin following a real added argument, not a loosened test. Said in the merge commit's message, and listed in the report as the one non-ledger hand change. The lead asks the student-view lane to confirm the guard's intent is kept.
- **`rosterMembership.mjs` with #866:** keep both functions; named in the report.
- **Added (the student-view lane's suggestion, the lead's order):** in the same R4 merge commit, beside the count at `tests/platform/newStudentViewFold.test.mjs:134`, an assertion that no argument of that call names the new view: none of `made.init.arguments`' source text matches `/__NEW_STUDENT_VIEW__|\.routes\b|StudentFrame|studentFrame|studentView/`. Shown red once against a deliberately swapped argument; listed in the report. Pre-checked on #867 alone: none of its 36 arguments matches, and R4's `studentAssignmentsLoadProblem` does not.

## 2026-12-21, evening: main merged into the five draft pull requests' heads (the lead's order)

The heads (#869 `claude/pr-district-r1` `1fa582942fbb`, #870 r2 `fb7600a53471`, #871 r3 `6e2c8fa433fd`, #872 r4 `6ecc092ec6bf`, #873 claims `20a6a8ea7cad`) have exactly this stack's trees. With full history, main was merged into each in order: first `c451f27ec1bf` (R5-PRE and R5-PRE2), then, when main moved, `ac74496531` (#868, the switch-ledger filing) on top of each, as the lead asked (one more merge, not a redo). No rebase, amend or force.

| | merge with c451f27ec1bf | tree | merge with ac74496531 | tree |
| --- | --- | --- | --- | --- |
| R1 | `710cf7315909a29f13fafb41e8b6abb9e8cdf5fa` | `4bc91197c426` | `5c6bed9be39cdb1f2721884269c059f9b9b86915` | `663a75ba977a5ba7e12c00603fbadac2b4cf1b8d` |
| R2 | `b3ae43aceb428836d479f5899732a0ee3fd1b115` | `9f15a38ebb5b` | `d1eab474110b0f7cd261c5dbea86cf97a8577c74` | `603bc4178fe534f1df20f72282f33e57673f7b90` |
| R3 | `39fb064a185d0dc137022dc9cb1b1e7718589997` | `ba08bc995c4e` | `1eb5290039c2ce5452aabb409ba2c2dcfc5afbaf` | `f9b6fe331b3db0dd263f928191d1ee60d3ea23e4` |
| R4 | `52b04012ec55f1cefbb39a3a5d1962bece54e612` | `727ffb5bdc21` | `2e2cfb7e1eec5f7dda981992adcb1ea7e7c89b59` | `0c34f40ded968d6c2d4f14eb7f17cbcd33368782` |
| claims | `124b3779ad142ec2e0a330ab70a599241ce7dd80` | `004a2567ee26` | `63acf18e0328eb2a8b54b10b1f9dffaef58303c1` | `c52e6026c8db36b8aabfc7e05aa133711d07b50d` |

Each merge's first parent is the head (or the merge below it is its second). Each "ac744" merge's parents are the "c451" merge and the merge below it (main, for R1).

- **How they are delivered.** This lane branch is cut from an old main and holds only notes and patches, so the ten commits cannot sit on it as five heads, and merging them in would mix the stack into it. They are in `slice-patches/merges-ac74496/district-stack-merges.bundle` (sha256 `80f3f8cf68434779397eb079480679f8623a6f69b677d279994120589fcf9590`; `git bundle verify` passes). It needs the five heads and main from origin: `git fetch <bundle> district-stack-merges` gives the ten commits with the shas above.
- **Conflicts, ledger records only.** Against c451f27ec1bf: `functions/lib/districtStamp.js.json` (R1), `functions/shared/districtTenancy.mjs.json` (R1), `functions/accountsFunctions.js.json` (R2), each the union of both sides' rows, no key differing between the sides. Against ac74496531 (the filing): `functions/classroomFunctions.js.json` (R2: 3 kept live, 13 already filed) and `src/app/student/studentShellViews.jsx.json` (R4: 2 kept, 3 filed). The live file keeps only rows not yet filed; every filed row equals the branch's copy; every kept row whole. After the ten merges, no live row repeats a filed one. Five code files were changed by both main (c451f27ec1bf) and the stack and merged with no conflict (`functions/accountsFunctions.js`, `functions/lib/districtStamp.js`, `functions/shared/districtTenancy.mjs`, `tests/platform/helpers/serverCallableHarness.mjs`, `tests/platform/unissuedDistrictRefusedFirst.test.mjs`). Main's change from c451f27ec1bf to ac74496531 touches no district code file.
- **Checks.** `ledger:switches` exits 0 on all ten (on the ac744 ones it notes main's own 20 live rows as the merge base's). At the tip `63acf18e03`: lint exit 0; `test:rules` 416/416; platform tests 21,830, 21,828 pass, 0 fail, 2 skipped (they run only under an emulator); the functions manifest against main, 272, every definition identical. The tip differs from main only in the stack's own files.

## 2026-12-21, afternoon: LINE23B built (the lead accepted the proposal below as written)

`slice-patches/recut-f3156b0b3/LINE23B.patch`: one commit, `e0d335b7d2`, on C3 `00621ca593`; tree `dc304f24814959314c4b7a62ea90cc542c22e08c`; sha256 `a4b8a03b0b2d8cfabf1880c40faf5b3ea0f474748a1921304f28ec844c79f647`. Checked with `git am` on C3. Readiness tool, tests and docs only; the functions manifest is identical to main.

- **The line** (`scripts/lib/districtReadiness.mjs`, line 23): this district's record READY; no record or no district NOT READY once claimRequired will be on, else NOTED, as before; **another district with a sound, active record: NOTED, not judged**, with the text "not judged here: … their own, and their sign-in is judged by readiness for that district. It does not depend on this one. In this district they have no standing access (decision Q4): they come in only through a staff entry, which is not built"; **another district with no record, an unreadable or invalid one, or one not active: NOT READY once claimRequired will be on**, else NOTED. The other district's record is line 2's read: nothing more is read. The text's last clause now says "carry their own district" (it said "this district", wrong when run for another one).
- **Tests.** Platform: each state under claimRequired on in the checkout, expected on, off, and expected off over the checkout; the other district found by id, not by any active one. 39/39. Five mutations, all red (any other district NOTED; status ignored; problems ignored; READY for another; any active other district). Emulator, `test:district-readiness:emulator` test 11: no record, no district, a district with no record, another active district (NOTED, claimRequired expected on and off), the same in setup (NOT READY), this district's (READY); nothing written, the address never printed. 12/12.
- **The two-district rehearsal pinned** (`tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, test 3b2): line 23 for B is NOTED with that text, from the tool and in process, and with claimRequired, requestDistrictFromAccount and knownDistrictsFromRecords on as well; for A, READY in both. 28/28; with the old line 23, 3b2 is red.
- **Audit four (row 8e1c7aa0d): TAKE, nothing owed.** Platform 39/39, readiness emulator 12/12, rehearsal 28/28; lint, ledger, manifest pass; its 6 mutations all red. **A small point, not owed, not done:** "sound" does not ask whether the server knows the other district. With knownDistrictsFromRecords off, an active district outside the program's own list is refused everywhere, yet line 23 run for another district reads NOTED. Step 7 still catches it: it needs line 23 READY for the administrator's own district, where line 8 reads NOT READY. **The lead's ruling (14:03 UTC): not now. A known, accepted gap.** LINE23B stays as audited (tree `dc304f248149`): step 7 and line 8 catch the case, and a new tree would cost another audit and another of the lead's runs for no hole closed.
- **January order:** step 7 says line 23 is run for the current district, the administrator's own. A new paragraph after the table: **open, the owner's, before step 8**: the master account company-owned with a hardware key (Q1), and no platform support for district B's data until `enterDistrict` is built (Q4).

## 2026-12-21, afternoon: proposal (design only, no code): line 23 for a district that is not the root administrator's own

**The finding** (the switches lane, via the lead): run for a second district B with claimRequired on, line 23 reads NOT READY ("the root administrator's staff record carries the district tx-desoto, not rehearsal-b"). There is one root administrator and one staff record, so for B it can never read READY.

**What the server actually does with him under claimRequired** (read at R4 `c412088bc5`):
- *His sign-in.* `resolveSignedInRole` (`functions/accountsFunctions.js:380-400`) takes his district from his own staff record, `teacherDirectory/{his address}`, and from nothing else (KG13): no record, or one with no district, is refused under claimRequired (`accountDistrictId`, `functions/shared/districtTenancy.mjs:297-300`); one naming a district the platform does not have is refused too. His sign-in is in his record's district, A. It does not read, and does not depend on, any record of B.
- *His requests.* With `requestDistrictFromAccount` on, every wrapped callable runs in his record's district, and a record of another district is refused: "That record belongs to another district." (`functions/lib/districtRequest.js:306`; `districtTenancy.mjs:424, 433`). There is no root-administrator exception on the server.
- *His browser.* Under the enforced rules, `rootAdmin()` is let in only beside `recordInCallerDistrict()` (`firestore.rules.district-draft`, e.g. lines 1124, 1323, 1355): he reads and writes A's records only. No identity in the rules reads every district.
- So under claimRequired he cannot act on B's data at all, through the browser or the server. That is what the owner decided: Q4 (no standing staff access; one district at a time, a logged, time-limited entry, visible to that district's admin) and question 40 (the administrator sees only the district on its own sign-in; another district is entered on purpose, through the server, with a record kept).

**How Q4 bears on it.** The way in to B is the entry of `docs/plans/2026-12-10-roles-and-staff-access-design.md` (section 3, step 3): `enterDistrict` writes a line in B's own audit log and answers with a short-lived sign-in for that tab carrying `district: B`, `districtAdmin` and `districtEntryUntil`. The rules' `districtAdmin()` and the server's `isDistrictAdmin` (`functions/shared/platformRoles.mjs:112-121`) already read `districtEntryUntil`; `enterDistrict` itself is **not built** (no such function in `functions/`). An entry is not decided by his staff record either: it names B for two hours whatever the record says. So his staff record is never the thing that lets him into B, and line 23 for B has nothing of B's to prove.

**Proposal: line 23 judges only the district his record names, and for any other district says so, NOTED.**

| His staff record | Line 23, run for this district | Why |
| --- | --- | --- |
| carries this district | READY (as now) | his sign-in is in this district |
| none, or no district | NOT READY once claimRequired will be on, otherwise NOTED (as now), **whichever district is checked** | his sign-in is refused everywhere: no district is his |
| names another district that has a record saying active | **NOTED, not judged** (new): "the root administrator's staff record carries another district, his own. His sign-in is judged by readiness for that district. In this one he has no standing access (decision Q4): he comes in only through a staff entry, not built" | his sign-in does not depend on this district; nothing of this district's can make it READY or NOT READY |
| names another district with no record, or one not active | NOT READY once claimRequired will be on (new) | the server refuses a sign-in in a district it does not have, so his sign-in is refused everywhere |

- **Not READY for B.** READY would read as "he can act here", which is false under Q4 until an entry exists; NOTED with the text above is the honest state.
- **The cost:** one more read when the record names another district: that district's own record (`districts/{id}`, its `status`), not a person. The address is still never printed. The district ids are printed, as now.
- **Tests, when built:** each of the four rows under claimRequired on and off; for B, the line is NOTED whatever the other district's id; the read of the other district's record, and none when the record carries this district; nothing written, no person printed. An emulator case in the readiness suite with two district records.

**What it holds on the January order.**
- **Nothing for the current district, nor for R5.** For A, line 23 is unchanged.
- **Nothing at step 8 either, once changed.** Step 8 asks of the second district's readiness only lines 1, 2 and 8. As it stands, B's report with `--expect claimRequired=true` carries a NOT READY on line 23 that can never clear, which could be read as a blocker. Better changed before step 8, as one small readiness patch.
- **Two things the lead may want on the page, from Q1 and Q4, which the January order does not mention today:** (1) Q1 says the master account becomes company-owned, with a hardware key, *before any second district*; step 8 does not name it. (2) Until `enterDistrict` exists, nobody at the platform can support district B's data. The administrator's own tools already put a new teacher and class in A (KG15 (3), step 8(d)). That is consistent with Q4, not a defect, but it means B's test teacher and student at step 8(e) are written as a connector would write them, and support for B waits for the entry. These are the lead's and the owner's to place, not this line's.

## 2026-12-21, afternoon: audit four's verdicts on the re-cut and on design (C)

Audit four, row 5cc5690cf:
- **The re-cut (R4 `baadf9c0a`): TAKE, nothing owed.** All seven trees reproduce; the delta is the five items and nothing else. Its gate on C3: platform 21,742/0 (2 skipped), challenge-finish 673/673, readiness emulator 12/12, roster-link 16/16, record-district 15/15, manifest identical to main; lint, ledger, build and first load pass.
- **C2 and C3: TAKE.**
- **C1: TAKE WITH CHANGES.** 8 of 9 mutations went red. The green one read any truthy `enforced` as enforced. Owed: a test that a flag of `"true"` or `1` is refused, since the rules need exactly `true` (`firestore.rules.district-draft` `districtEnforced()`, `== true`). **Done**, as a fourth C1 commit: the emulator test writes `"true"`, `1`, `"yes"` and `{}` and checks each is refused. With the server's check loosened to `Boolean(...)`, it goes red; restored, 9/9 in the file, challenge-finish on the new C3 673/673. C2 and C3 cherry-pick onto it unchanged; the table below has the new heads, trees and sha256.
- **Small, not owed, done in the same commit:** the design note's last section said the bootstrap addresses were not covered. It now says line 24 covers each once signed in, and January step 7's hand check covers them before.
- **Re-check of C1 (row 2cc8b6035): TAKE, nothing owed.** C1 `1166259b8`, C2 `4d11040cc`, C3 `60caca112` reproduce on R4; range-diff shows only the new test-and-doc commit; key-shadow test 9/9, lint and ledger pass; the truthy-flag mutation now red, so 9 of 9 for design (C).
- **Follow-up, not owed (noted, not done):** with the answer-history stand-in removed, its 4 tests fail because they call the reducer outside `withEachDistrict` with a made-up district. So no test runs the reducer with stamping on. A test that runs it inside a real district's request, stamping on, would close that.

## 2026-12-21, midday: the re-cut on main f3156b0b3, gated, and design (C) in three slices

Base: `origin/main` `f3156b0b3927023562dc2a7988ade0728235befc` (tree `ec1bd18a0933`). Patches in `slice-patches/recut-f3156b0b3/`, each applied with `git am` in order on the base; every tree below was checked that way.

| Patch | Commits | Head | Tree | sha256 |
|---|---|---|---|---|
| R1′ | 5 | `925cedfe23` | `bb6375ad24be376c722c58895873bcf359bfe86b` | `e0f5414601d8e796080a42b621441ca78d03e29439811976c8d853cdfa66e3d0` |
| R2 | 22 | `61868edaeb` | `fc6abf1421d073018bc98625f86c2a117dd827ea` | `7c01dd9cd8fb4242f5e41ff0afa6792621e5ecc95238706c41355362313416f7` |
| R3 | 2 | `8f7f6319e6` | `02d8507a47cf44327e0c2c3b14e53000026bf7c4` | `67bf276de410bfb8648941e49b8e03359c5ec02c0f5b57261ec0fd9202b29b4a` |
| R4 | 5 | `c412088bc5` | `baadf9c0a8c766c10b9eaedfc3fa22c7886067fe` | `b82bf77d18fac0671f4bac6cb76c4b7b1a98873bc88868c130bd56f05fd6f43d` |
| C1 | 4 | `8eafb28643` | `1166259b89e0ced2256408e844c7355c235b9b84` | `85715a9fad43fd7868715dc0ee01b8e99c55e9a56bab6839ae47a3d44c78c542` |
| C2 | 1 | `5c495e4a13` | `4d11040cc66e87f9df9b2a61a2e39f9fb61d968d` | `9fb20d27dd6f5164046da0faf81729b9db39ccdb4918d17b5a75b83b1046e206` |
| C3 | 1 | `00621ca593` | `60caca11201c14e084d4bdf8777f4b7108fa9ee0` | `a67cb9fac3184b9a0631c34499fbfa0b9993ece2450e3ea8c5e4b6b495f542de` |

**What is in the re-cut** (the lead's order of 10:25 UTC):
- LINE23 and LINE24 folded into R2.
- R1′'s test-only stamping-off stand-in for `tests/integration/studentAnswerHistoryReduction.test.mjs` (#853's suite, which counts 2026-27 records that R1 stamps).
- A second test-only commit in R1′, found by this gate: main's new `tests/integration/rosterLinkDeletedStudent/rosterLinkDeletedStudent.test.mjs` test 9 ("with stampNewWrites on, a link writes its district …") builds its world assuming stamping is off. Under R1 the world came out stamped and the first assertion failed. Its world is now built under `standInDistrictTenancyForTest({ stampNewWrites: false })`, as its own comment says; every assertion is unchanged. 16/16 on R1′ and on R4.
- "WithAuthData" corrected to `onDocumentWrittenWithAuthContext` in `docs/plans/switch-ledger/notes/r2-sign-in-district.md`.

**Merge resolutions against main** (for audit four):
- `functions/classroomFunctions.js` `linkGoogleAccount` (R2): main moved the alias, directory and roster-row writes into one `runTransaction`, with the roster row read again inside it (`rosterRowAcceptsEffects`). Kept main's transaction whole; R2's change is only the claims call after it: `await assignClaims(request.auth.uid, { role: "student", studentId }, decided);`. The one server-code merge.
- `tests/platform/signInUnderClaimRequired.test.mjs` (R1, then R2): main's new assertion splits a link's roster-row reads into plain reads and the one inside the transaction (`transaction.getAll`). Carried into R1's `firstSignIns` helper; in R2 its `rosterReads` counts plain reads only (1 with every switch off, 2 as shipped), plus `['transaction.getAll']` in both. 19/19.
- `scripts/lib/districtReadiness.mjs` and its tests (R2, LINE23, LINE24): main added line 14's typed goal words (`readGoalWordsTtl`) and emulator test 14. Both sides kept, imports merged.

**The gate** (`$S/v-gate.sh`, the full gate, on the R4 tree before the roster-link fix; the fix changes that one test file only, and that suite was run again on R1′ and on the new R4):
- Platform and tools tests: 23,772, 23,770 pass, 0 fail, 2 skipped (they run only under an emulator, as on main).
- Rules: 416/416. Lint, build, Firebase build, the switch ledger: all exit 0.
- Emulator: 39 suites, 1,234 tests. 1,233 pass; the one failure is the roster-link test above, then 16/16. `test:challenge-finish` 672/672.
- Tools: 21 steps, all exit 0. First load within its baseline.
- Functions manifest at R4 and at C3 against main: 272 functions, every definition identical.

**Design (C), the owner's answer to Q93** (the assignment's own district as proof once the rules are enforced; design `docs/plans/2026-12-21-assignment-district-without-a-class.md`). Built on R4; each slice is identical to main while its switch is off, and each is to be asked of the owner by number before any pull request.
- **C1, the server** (`functions/lib/districtRequest.js` `assignmentAnchorsDistrict`). With `knownDistrictsFromRecords` on, an assignment in no class runs as its own `district` only while `platformFlags/districtTenancy` reads `enforced: true`. Not enforced, or no district on it: refused, as before. The district must still be a known, active one, and a named teacher of another district still refuses. The flag is read fresh, and only on that path; with the switch off the code is not reached. Tests: platform (the four triggers; enforced, not enforced, read fresh, no district with no read, an unknown district, a disagreeing teacher, a class never reading the flag), two mutations red; emulator (`assignmentNoClassKeyShadow`: the real flag read, the shadow equal to main's twin; red with the reader always true). challenge-finish with C1–C3: 673/673. District platform tests: 636/636.
- **C2, readiness line 22.** Before R7: READY when every assignment in no class carries a district and the rules' flag, as read, says enforced; otherwise it names what is missing. 39/39, two mutations red.
- **C3, the runbook.** January order step 8(a): line 22 READY with `--expect knownDistrictsFromRecords=true` before R7, after the backfill with `--district` for `assignments`.

Questions for the owner, by number, before any pull request: **C1** (the server takes an assignment's own district once the rules are enforced), **C2** (line 22 judges that), **C3** (the January step).

## 2026-12-21, evening: readiness line 24, every staff account's own staff record (a delta on LINE23)

`slice-patches/recut-e281c2f33/LINE24.patch` is one commit, `f06d8ba889`, applied with `git am` on LINE23 `4da89e78db`. sha256 `158234b7b9366a70f553354c93296932f823f2b38bc391ec48dff11d0af387aa`. R3 and R4 cherry-pick onto it with no conflicts (R4 `66c1469e16`, tree `4d58dd0e413a88452fc79f80641a16289138ccc3`). It goes into R2 at the re-cut and is gated in full there. Until then, it has run only its own tests.

- **Asked** (audit four's R5 verdict, the lead's order): the widest form of line 23 the tool can honestly prove.
- **What the tool can read:**
  - The Auth accounts and their labels. An account is known to be staff only by its role label, `role: 'teacher'`. The root administrator carries one too, once signed in.
  - Each such account's staff record, found as the server finds it at sign-in: `teacherDirectory/{verified email}`, with none for an email not verified (SI3).
- **What it cannot read:** an address the functions let in with no staff record and no label. That is `INITIAL_TEACHER_EMAILS`, an environment variable of the deployed functions, and the root administrator before a first sign-in (line 23 covers the latter).
- **Line 24, "every staff account's own staff record carries this district":**
  - An account whose label or record names another district is that district's, and is not judged here.
  - Judged: no verified email, no record, a record with no district, and a record naming another district on an account labelled this one.
  - NOT READY once claimRequired will be on, otherwise noted.
  - The line's text says what it cannot see, and points to a hand check. January order step 7 now lists lines 23 and 24 and that hand check of `INITIAL_TEACHER_EMAILS`.
- **Line 6 is left as it is.** It counts labels, as the rules-flag tool reads it. Line 24 is where the record is judged.
- **Tests:**
  - Platform: every state of one account, the page-by-page read (no read for an unverified email), and the line under each switch. 37/37 in the file.
  - Emulator: test 12 uses seven real Auth accounts. It checks the counts, NOT READY, no person printed and nothing written. 11/11.
  - Six mutations all go red. Lint and the ledger pass.
- **The lead's ruling (08:42 UTC):** LINE24 stays if audit four gives it TAKE. If audit four finds it wrong or noisy, the line is dropped and only the step 7 hand-check text is kept. The hand check stays either way.
- **Audit four: TAKE, nothing owed** (its row at `463b11b4a`). It reproduced the R4 tree `4d58dd0e4`. Its runs: platform 37/37, emulator 11/11, lint and ledger clean. Its mutations: 9 of 9 went red. The record lookup matches `accountRecordPathFor` and `callerEmail` exactly. On "another district's, not judged": district B's own report judges that account. A label or record naming a district the platform does not have is refused whether claimRequired is on or off, and line 6 or line 10 reports it. So line 24 stays, by the lead's ruling.

## 2026-12-21, evening: readiness line 23, the root administrator's staff record (its own patch)

`slice-patches/recut-e281c2f33/LINE23.patch` is one commit, `4da89e78db`, applied with `git am` on R2 `9d7b875718`. sha256 `2e34724c744b0ab4249f263ef579edaf36596995f820102741a8e1f2ffbbf446`. R3 and R4 cherry-pick onto it with no conflicts (R4 tree `ae8c929383702ff8b5dcddb9c4ff4ffa83490921`). It goes into R2 at the re-cut on the new main and is gated in full there. Until then, it has run only its own tests.

**Audit four: TAKE, nothing owed** (its row at `09a462188`). It reproduced the R4 tree `ae8c92938`. Its runs: platform 36/36, emulator 10/10, lint and ledger clean. Its mutations: 9 of 9 went red. Its view: widening isn't needed, since only the root administrator and `INITIAL_TEACHER_EMAILS` pass as staff with no record, and line 3 catches a record with no district. Any widening is judged as its own delta (LINE24, below, sent to it).

- **Line 23, "the root administrator's staff record exists and carries this district"** (the lead's order, from the last-three-switches lane's emulator finding). With claimRequired on, `resolveSignedInRole` takes the administrator's district from that record alone. The district on their token is not consulted (KG13). So with no record, a record with no district, or one naming another district, their sign-in is refused.
- **How it judges:** READY when the record carries this district. Otherwise NOT READY once claimRequired will be on (`--expect claimRequired=true`, else this checkout's value), and NOTED while it will be off. It names the state by role. The address (from `functions/shared/rolePolicy.mjs`) is never printed. Read-only, like the rest of the tool.
- **Why line 6 did not cover it:** the claims pass counts an account whose claim already names the district as labelled before it reads the record (`accountClaimVerdict`, `scripts/lib/districtClaimsBackfill.mjs`). An account with no claim and no record is counted as "no record", which never makes line 6 NOT READY.
- **Tests:**
  - Platform: every state, with claimRequired on, expected on, off, and expected off over on; plus the fact read from a record. 36/36.
  - Emulator: `test:district-readiness:emulator` test 11 runs the CLI over the four states. It checks that the address is never printed and nothing is written. 10/10.
  - Four mutations all go red: READY for any record, never NOT READY, the record not read, a blank district taken as one.
  - Lint and the ledger pass.

## 2026-12-21, later: the lead's five items in one delta, re-gated

This replaces the table in the next section. Patches in `slice-patches/recut-e281c2f33/`, applied in order with `git am` on main `e281c2f33` (checked: the trees below come out). R1′ is byte-for-byte the same patch as before.

| Patch | Head | Commits | Tree | sha256 |
| --- | --- | --- | --- | --- |
| R1′ | `f115b3add8` | 3 | `fe145ecd8f405a79a40d086492e91f602c7045f2` | `9ef57f33047103630ef60dcb6751f443ae27129baabd4bd5e4cc059bf8920159` |
| R2 | `9d7b875718` | 19 | `7874ab3e45a3b6492617943784e8363181a60330` | `a53511ee7da98c4057c219aa948c69d4886fc6579953025ee8bc8cdc032f42a2` |
| R3 | `b67a5fe7ab` | 2 | `73fdf18051625747ea957149b59d3bf551e397f8` | `e081a4121289b786f34768a1b3578db419bf6419bc78107dbabda4dafcbcb7b6` |
| R4 | `f8b8be16b3` | 5 | `7be9430d112a97e6928f4e48f69ae22c20a4fceb` | `2d1741902884b57772a7bba07df430b8946c1884503ce43ac49fa680284d9ec6` |

R2 gains five commits. R3 and R4 are the same commits, cherry-picked onto it with no conflicts.

- **Item 1 (F1) and item 4 (line 3 holds R2 for any class or roster row with no district):** accepted as they were. No change.
- **Item 3: authThrottle on line 3 (`eb9de17a28`).** A wrong guess at a student ID on no roster is counted with no district, because nothing says which district a mistyped ID belongs to. Line 3 now counts these records apart, on a READY line, with their age. They never make line 3 or a completeness report incomplete. Every other collection stays strict. The backfill prints that count apart too.
- **Item 5: readiness line 21 (`2a7b030cd9`).** NOT READY when claimRequired is (or, with `--expect`, will be) on while requestDistrictFromAccount is off. With that pair every PIN sign-in is refused. Step 7 of the January order now starts with line 21 READY under `--expect claimRequired=true`.
- **Item 2: an assignment in no class (`77326a35a8`, `eff549ee19`, `9d7b875718`).**
  - (a) While knownDistrictsFromRecords is off, an assignment in no class runs as the single known district. Its own district, if it has one, must be that district, and every named teacher who gives a district must agree; otherwise it is refused as before. All four assignment triggers (`shadowAssignmentKeys`, `absorbSharedStudentControls`, `queueReleasedAssessmentGrades`, `expediteCheckpointsOnSectionClose`) now give main's results for a library item, a server content release, an assignment whose classes were all removed, and the stale-shadow edit. The new suite `tests/integration/assignmentNoClassKeyShadow.test.mjs` checks each case against a twin run with main's switches: 8 tests. Against the old `districtRequest.js`, 5 of them fail.
  - (b) A teacher named by uid with no Auth email, a disabled account, no account at all, or an email with no stamped staff record gives no district. That is no evidence against the class's district: the assignment runs as its class's district and is stamped. Only a named teacher who gives a different district refuses. This is tested in the platform suite and in `test:record-district:emulator`'s K2 test, against real Auth, with B's teacher still refused and nothing stamped. With the disagreement check removed, that test goes red.
  - (c) With knownDistrictsFromRecords on, an assignment in no class stays refused. New readiness line 22 is NOT READY for R7 (knownDistrictsFromRecords) while any assignment is in no class, stamped or not. Otherwise it reads NOTED. The finding and its two ways out are in R2's notes: `onDocumentWrittenWithAuthData`, or a server-written author on every save path. The last-three-switches lane has been told that R7 carries this precondition. The backfill stays stricter than the triggers (`scripts/lib/districtAnchors.mjs`). On its own it stamps no assignment in no class, and none whose named teacher gives no district; it lists them instead. A run with `--district` stamps them.
  - (d) With R2's switches off, the server is identical to main. The manifest compared with `e281c2f33` lists 272 functions both sides, and every definition is identical.
- **Server code changed by the stack (restated):**
  - R1′: `districtStamp.js`, `sharedSettings.js`, `platformFunctions.js`, `districtTenancy.mjs`.
  - R2:
    - `accountsFunctions.js` (`studentSignIn`, `resolveSignedInRole`, `readStudentRosterPresence`)
    - `classroomFunctions.js` (`linkGoogleAccount`)
    - `lib/districtRequest.js` (`withCallerDistrict`, `studentRecordFromClass`, and now `withRecordDistrict`, `anchorsOf` and the new `assignmentAnchorsDistrict`)
    - `lib/districtSignIn.js`, `shared/classModel.mjs`, `shared/rosterMembership.mjs`, `shared/districtTenancy.mjs`, `shared/assignmentAnchors.mjs` (header comment only)
  - R2 also changes the scripts:
    - `scripts/lib/districtReadiness.mjs` (lines 3, 20, 21 and 22)
    - `scripts/lib/districtCompleteness.mjs` (the authThrottle exemption)
    - `scripts/backfill-district.mjs` (prints it apart)
    - the F1 record tools (`districtSecondActive.mjs`, `districtRecordWriter.mjs`, `districtEndMark.mjs`)
  - R3 and R4: browser only.
- **One full gate on R4 `f8b8be16b3`:** platform and tools 23,671 tests, 23,669 pass, 0 fail, 2 skipped. Rules 413/0. Lint, both builds and the ledger pass. The 21 CI tools steps all exit 0. First load: student 691.4 KB, teacher 802.5 KB (gzip), within the baseline. Manifest: 272 functions at `e281c2f33` and here, every definition identical. 38 emulator suites, 1,215 tests, 1,214 pass, 1 fail:
  - **The failure is the stack's, through a test on main that #853 fixes, and #853 needs one more change under R1.** `test:challenge-finish` test 504 ("with a clock: nothing before the year has ended…", `studentAnswerHistoryReduction.test.mjs:54`) gave expected 1, actual 6. It failed in the gate and again on the one re-run. On main `e281c2f33` the same suite passed, 664 of 664, at the same time. It is not the chance failure it was taken for. The reduction counts every 2026-27 answer-history record in the shared emulator. On main, stamping is off, so `studentAnswerHistoryCapture.test.mjs` captures nothing. Under R1, stamping is on, and that file really writes this school year's records, which the reduction then counts (and cuts). That makes the failure likely on most runs (the gate on `82d074fd68` passed it in two of three). No product file is involved, and the stack doesn't touch this test file.
  - #853 (open, head `9cdef842ea`) gives this file's records a district of their own and scopes each reduction to it. That is the right fix, but on the stack it fails 4 tests: under R1, `stampDistrict` refuses to write over a record stamped with another district ("That record belongs to another district."). With #853's file plus stamping named off for the whole file (one `standInDistrictTenancyForTest({ stampNewWrites: false })` in `before`, restored in `after`, as R1′'s `f115b3add8` does for the capture test), `test:challenge-finish` on R4 gives 672 of 672. That was checked here and not committed; the diff is below.
  - **The lead's ruling (2026-12-21):** #853 is not changed. It is first in the owner's merge order, and a new head would restart its checks. R1′ gains the stand-in as a new test-only commit at the next re-cut, on the main that has #853 and the other queued merges. Until then this stack is gated, with one known test failure whose fix is written and waits for #853 on main. Nothing from this stack goes to the owner before the re-cut on the new main is gated with `test:challenge-finish` green.

```diff
--- a/tests/integration/studentAnswerHistoryReduction.test.mjs (#853 head 9cdef842ea)
+++ b/tests/integration/studentAnswerHistoryReduction.test.mjs
@@ -33,6 +33,10 @@
 const require = createRequire(import.meta.url);
 const store = require(path.join(repo, 'functions/lib/studentAnswerHistoryStore.js'));
 const history = await import('../../functions/shared/studentAnswerHistory.mjs');
+const { standInDistrictTenancyForTest } = await import('../../functions/shared/districtTenancy.mjs');
+// Stamping (stampNewWrites) has shipped on since R1; this file's records carry a district of their own, which
+// stamping would refuse to write over, so stamping is named off for the whole file (its own process).
+let restoreTenancy;
 
 const HISTORY = db.collection('studentAnswerHistory');
 // A district no other file writes: this file's records, and its reductions' walk.
@@ -52,11 +56,13 @@
 const snapshot = async () => Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, (await HISTORY.doc(id).get()).data()])));
 
 before(async () => {
+  restoreTenancy = standInDistrictTenancyForTest({ stampNewWrites: false });
   await HISTORY.doc('ahreduce-ended').set(record('ahreduce-ended', { schoolYear: '2026-27', attempts: 5 }));
   await HISTORY.doc('ahreduce-later').set(record('ahreduce-later', { schoolYear: '2027-28', attempts: 3 }));
   await HISTORY.doc('ahreduce-done').set(record('ahreduce-done', { schoolYear: '2026-27', attempts: 1, reducedAt: new Date('2027-05-23T00:00:00Z') }));
 });
 after(async () => {
+  restoreTenancy?.();
   await Promise.all(IDS.map((id) => HISTORY.doc(id).delete()));
 });
 
```
- **Audit four: TAKE, nothing owed** (its row at `113df5d07`). All four trees match, and the 272 functions are identical.
  - It could not move an assignment across districts. With the rules enforced, a browser's assignment must carry the caller's own district, and the trigger refuses a record whose district differs from its class's. Before then, only one district can be active.
  - Its runs: unit tests 100/100, record-district 15/15, `test:platform` 21,640/0. `test:challenge-finish` gave 672/672; test 504 passed in its run, so that failure is likely, not certain, on the stack.
  - Its mutations: 8 of 9 went red. The ninth leaves unchecked a class with no district, and is equivalent, because no district still refuses.
- **Owed:** the re-cut on the new main (with #853), with R1′'s stand-in commit, and a gate with `test:challenge-finish` green. Also the owner's ruling on rows with no classId.

## 2026-12-21: the re-cut on main e281c2f33, re-gated after F1 and the integration fixtures (superseded by the section above)

The patches for this table were replaced by the section above.

| Patch | Head | Commits | Tree | sha256 |
| --- | --- | --- | --- | --- |
| R1′ | `f115b3add8` | 3 | `fe145ecd8f405a79a40d086492e91f602c7045f2` | `9ef57f33047103630ef60dcb6751f443ae27129baabd4bd5e4cc059bf8920159` |
| R2 | `52a9a6539e` | 14 | `e455dce6a31bacbacf45535c0ce291295a915712` | `a37decbaf66e9a4ddb86b4f165c22b897eedbe230ec96cb8ce76ca269e9dead5` |
| R3 | `1b69f5b6d4` | 2 | `d72c67d099e24fca2f885823ea15e47c9c3d4cbe` | `2b717d9596d69cdc9dc53fcc2517764b6014429ee9372f8ede05e2ebf96d0789` |
| R4 | `82d074fd68` | 5 | `7738836b315ef8a28443f77da238321729a2ef1d` | `28f7af4dffa54d2e3be840733ba9044cb1eb652f5967722914870ba1c4e0157f` |

What changed since the table below:

- **R2, audit four's F1, closed where it starts (`3e29ce1e25`, the lead's 19:17 and 19:18 ruling).** The district-record tools refuse a second active district while the rules' flag is not enforced. The first district's own record stays writable, and an undo of an end mark that would make a second district active is refused too. While knownDistrictsFromRecords is off, no claim is issued for any district but the one known: that was already true as shipped (`accountDistrictId` knows only the checked-in district), and the audit's forged row is pinned as refused. Readiness line 20 reads NOT READY while more than one district is active and the flag is off. Server-written placements are named as a later finding, not built. R2's operator steps, the January order and the break plan step 26 wait for line 20. Scripts, docs and tests only; no server function changed by it.
- **R1′ gains `f115b3add8` (test-only).** R1′'s tree alone failed four platform tests and two `test:challenge-finish` tests, all answer-history tests that need stamping off. They now name `stampNewWrites` off. The platform copy was fixed inside R2 before (`4f8561c471`) and has moved here. R1′'s code is unchanged.
- **R2 gains `52a9a6539e` (test-only, 49 integration fixture files).** R2 ships issueDistrictClaim and requestDistrictFromAccount on, and the fixtures of six emulator suites predated that (348 of 661 failed in `test:challenge-finish`). Each class is now stamped with its district, and each roster row names its class and that class's teacher. With R2's two switches turned off, the unfixed suites give main's results and R2's refusal appears 0 times, so the check can't be reached with the switches off. Two fixtures go beyond stamping: `assignmentKeyShadow` assigns its unsplittable assignment to a class (with R2 on, an assignment in no class has no district, and its key-shadow trigger does not run), and `gradeWritesPerSubmit` seeds its roster rows stamped (otherwise the grade trigger's one stamp-from-class write shows in the per-Submit ledger).
- **The gate had holes, now closed.** Seven emulator suites weren't in it: `test:challenge-finish`, `test:test-cycle-certification`, `test:secure-exam-navigation`, `test:secure-exam-auto-finalize`, `test:canonical-persistence`, `test:grade-authority` and `test:demo-people-writer:emulator`. It now runs every emulator script in `package.json`.
- **One full gate on R4 `82d074fd68`:** platform and tools 23,666 tests, 23,664 pass, 0 fail, 2 skipped. Rules 413/0. Lint, both builds and the ledger pass. 38 emulator suites, 1,207 tests, 1,206 pass. The one failure is main's own: `test:challenge-finish` #496 ("with a clock: nothing before the year has ended…", `studentAnswerHistoryReduction.test.mjs`, expected 1, actual 6). It fails the same way on main `e281c2f33`, passed in two of the other runs, and is in a file this stack does not touch. The 21 CI tools steps all exit 0.
- **First load at R4:** student 691.4 KB, teacher 802.5 KB (gzip), unchanged.
- **Server functions changed:** as listed below, plus the F1 record tools in `scripts/lib/` (`districtSecondActive.mjs`, `districtRecordWriter.mjs`, `districtEndMark.mjs`, readiness line 20 in `districtReadiness.mjs`).
- **Owed:** the owner's ruling on rows with no classId, and main's flaky #496 (not this lane's).

## 2026-12-20: the re-cut on main e281c2f33, gated (superseded by the section above)

Patches in `slice-patches/recut-e281c2f33/`, applied in order with `git am` on main `e281c2f33`. This table replaces the older one below for the current stack.

| Patch | Head | Tree | sha256 |
| --- | --- | --- | --- |
| R1′ | `313a8441c5` | `76aab8456b195e2dbc26ce3794d14cdfa8f07256` | `ab16c1874bf6e1bd5479b80278c08b041c4422575f92a8f21e47e3065067a4e2` |
| R2 | `2cc5bbb242` | `0433e9bf7116a923c836f46765f901183abfdfb5` | `b95bbc2dd8def8383689a3b3cb5908e71563b4a228201697e7f2a9bc047e056d` |
| R3 | `ce3588524f` | `2c9802ba21e8a193e7f379448f9d1b76cc245443` | `1bdec813beec590952b68e2063700c882fa0547d2780820768d55f6cbb10259c` |
| R4 | `47cdecca52` | `c397e955ada673d3ce7b0274efd676d5119dcef8` | `37b0e8e3b58724df23f53eb12930103351d64cb5fcf590dacfa3b60de69c0d86` |

- **R2 now contains:** option (b), the server check that a row's class is trusted only when its teacher of record is the teacher the row names, otherwise "unavailable". It also contains the window test (R2 on, the rules switch absent, off or on), readiness line 19 (rows not naming their class's teacher; R2's switches wait for it to read zero or each row to be explained), and fixtures that main's new tests needed under R1 and R2. The other server readers of a row's classId are listed, not changed, in `docs/plans/switch-ledger/notes/r2-sign-in-district.md`.
- **Server functions changed:**
  - R1′: `districtStamp.js`, `sharedSettings.js`, `platformFunctions.js`, `districtTenancy.mjs`.
  - R2: `accountsFunctions.js` (`studentSignIn`, `resolveSignedInRole`, `readStudentRosterPresence`), `classroomFunctions.js` (`linkGoogleAccount`), `lib/districtRequest.js` (`withCallerDistrict`, `studentRecordFromClass`), `lib/districtSignIn.js`, `shared/classModel.mjs`, `shared/rosterMembership.mjs`, `shared/districtTenancy.mjs`; and the readiness report, `scripts/lib/districtReadiness.mjs`.
  - R3 and R4: browser only.
- **One full gate on R4 `47cdecca52`:** platform and tools 23,658 tests, 23,656 pass, 0 fail, 2 skipped. Rules 413/0. Lint, both builds and the ledger pass. All 31 emulator suites pass, 395 tests, 0 fail. The 21 CI tools steps all exit 0.
- **First load at R4:** student 691.4 KB, teacher 802.5 KB (gzip).
- **Owed:** the owner's ruling on rows with no classId. The `saveClass` residual is named in the R2 notes.


## Status for whoever picks this up (2026-12-19, late UTC)

Every patch is on this branch under `slice-patches/`. Each is a `git format-patch` series; apply it with `git am` on the base named. The stack's commits themselves were made in local worktrees, and the patches reproduce them exactly (same trees). Nothing was deployed or run against any Firebase project. No pull request was opened by this lane.

| Patch | Apply on | Head commit | Tree | sha256 | Audit |
| --- | --- | --- | --- | --- | --- |
| `R1.patch` (re-cut, R1′) | main `0b74d2ebec` | `c1437b1127` | `ed828cb4351f37243bd4861946931f9a6466779e` | `481458552d86903c68d1ebd04277cce6acf6fd92fe8be2c0a9b98e30e2054522` | audit four: TAKE |
| `R2.patch` | R1′ `c1437b1127` | `2a08b87a56` | `befd7186d9ed6b5bed2a43f995d340b44d678632` | `d46a379016dd868914b527058b7beb4f45b3c69681ade391cb41edbfea9d93e1` | audit four: TAKE WITH CHANGES (one item owed, below) |
| `R3.patch` | R2 `2a08b87a56` | `673274cd4c` | `821e1513c9746a41af71ddc5fb578ffd17dd5f5a` | `a7b4291a2d83d815637fe3a74f8184c5b5ed4f637c9423d33554e669a1be2505` | audit four: TAKE |
| `R4.patch` | R3 `673274cd4c` | `3fadde652b` | `a99a9f1b66aa6ff1f5e1a589aba7bda027533661` | `f5ebb4107b204ebee0c7e7dc45e5da53c2156e887b82b9383674546f8ddbd274` | audit four: TAKE |
| `JANORDER.patch` | main `0b74d2ebec` | `0fb19a1d21` | (one doc row) | `db5b9fdd2648ce33ea45112eaa5bfcb61371ba471c69ca3648f5abd81e2c75e5` | audit three: CONFIRMED |
| `LINE16.patch` | main `35c59ffca` (merges cleanly on `0b74d2ebec`) | `b5534b3715` | `6d0580d385d069c986afec4329995ffb887a1f86` | `20afe276bab30b3348eafd91ace6b8814177ac10f49b6279d7fac6966ac5be0a` | audit two: TAKE |

**Gates.** R4's head, with R1′ to R3 under it: platform and tools 23,505 pass, 0 fail, 2 skipped; rules, lint, both builds, the ledger; all 31 emulator suites one at a time (389 tests, 0 fail); the 21 steps of the CI tools job. All exit 0. R2's head passed the same steps.

**The ruling waited for (the lead's).** Audit four's item owed on R2: the grades create rule (`firestore.rules`, about line 1001) does not check `classId`, so a teacher in district A can create a roster row in district B's class. With R2 on, that student is in B, and `resetStudentPasscode` accepts the teacher named on the row. There are three routes:
- (a) a rules change: a browser-created row's `classId` is absent, or a class the caller teaches in their own district. That is the rules promotion lane's work.
- (b) a server check in R2's `studentRecordFromClass`, behind its switches: refuse a row whose named teacher does not teach that class. This lane recommends (b), with (a) added to the paper proposal for that lane, after checking how co-teachers are written.
- (c) an emulator proof that such a row cannot be signed in to.
Nothing is built until the lead rules.

**Release conditions left (none is this lane's to do):**
1. The owner's go-ahead G4 for R2, not given; he waits for this audit. R3 is January order step 2 and R4 is step 5.
2. Readiness lines 3, 12, 14 and 16 READY before R2 (JANORDER). Line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`, and R4's two composite indexes (rows 7 and 8) built in production, before R4.
3. One run of the browser journeys with both browser switches on, for R3 and R4: the restroom lane's harness, re-cut on R4's head.

**To resume, for a stranger:**
```
git fetch origin main claude/lane-first-release-readiness
git worktree add --detach ../stack 0b74d2ebec && cd ../stack
git show origin/claude/lane-first-release-readiness:slice-patches/R1.patch | git am
git show origin/claude/lane-first-release-readiness:slice-patches/R2.patch | git am
git show origin/claude/lane-first-release-readiness:slice-patches/R3.patch | git am
git show origin/claude/lane-first-release-readiness:slice-patches/R4.patch | git am
git rev-parse HEAD^{tree}   # a99a9f1b66aa6ff1f5e1a589aba7bda027533661
```
Then, once the lead rules, change R2 with new commits (no amend), gate it, restack R3 and R4 with `git cherry-pick`, and gate R4's head. Gating means `node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`, `npm run test:rules`, `npm run lint`, `npm run build`, `npm run build:firebase`, `npm run ledger:switches`, every `test:*:emulator` script one at a time, and the CI tools job's steps. The rules: push only to this branch; nothing against a real Firebase project; no force-push, rebase or amend.

# Lane: first-release readiness

Branch `claude/lane-first-release-readiness`, cut from the spine at `58219b98`.
A design-and-checks lane for the first release (live `7a5d4732a` to the candidate `33782fbd1`). Nothing here is deployed, nothing was run against any Firebase project, and nothing is written to production. No pull request.

## Where the lane stands (2026-12-17, evening UTC)

- **The page:** `docs/plans/2026-12-17-first-release-readiness.md`. Audit three confirmed `1a88f8e1d` and `0e9455f7`. Since then: the Agreed plan box (the owner's six answers), the refresh on `f27e5a596` (#813 and #814 merged), and section 2's "What is fixed, and what is proposed".
- **The documents patch:** `slice-patches/RELEASEDOCS.patch`, one commit on `main` `f27e5a596`. Base, commit, tree and sha256 are on the readiness page, section 2. Documents and the test that pins them only: `AGENTS.md`, `docs/DEPLOY_FROM_CLOUD_SHELL.md`, `tests/platform/releaseDocsRoute.test.mjs`.
- **The operator plan:** `docs/plans/2026-12-17-first-release-operator-plan.md`, for the agent who runs the release in the owner's terminal (the owner's decision: he does not run it himself). Every command and printed line quoted from `main` `f27e5a596` with file and line; nobody has run any of it against production.
- **RELEASEDOCS is re-cut** as `90e01ca4` on `f27e5a596`: `1248199f` fixed the live-site line (the tool prints `Live site started cleanly.` itself); `90e01ca4` fixes the first finish line, which also names `access:functions` (audit three).
- **2026-12-18:** RELEASEDOCS merged as #817 (`main` `33782fbd1`, tree `1fbb1a5c3`, the audited tree). The readiness page and the operator plan now name `33782fbd1`, 36 pull requests, and mark disagreements 2 and 3 closed; 1, 4 and 5 (all scripts) remain for after the release. Every script quote re-checked: `git diff --stat f27e5a596 33782fbd1` touches no script; the offline plan gives the same 42 steps.
- **The Steps page, step 9:** now quotes the release tool's real finish line (spine document, not on `main`).
- **2026-12-18, the lead's two items:** (1) `docs/plans/2026-12-18-done-and-left.md`, the owner's one page: each step done, waiting on his yes, or not built, and which could come earlier with a release on Sat 19 Dec (the December steps) and which cannot (the January ones: school days between switches, parts not built; the purge yes by Wed 23 Dec). (2) `docs/plans/2026-12-18-release-rehearsal.md`: the release and the rules-and-Hosting rollback rehearsed end to end against the stand-in project `demo-mm-rehearsal`. Both runs ended with exit 0, and nine wording differences were found and fixed on the operator plan.
- **2026-12-18 evening, the lead's next item:** `docs/plans/2026-12-19-december-steps-rehearsal.md`. Steps 10 to 13 and 15 to 17 of the Steps page (backup, restore, the purge rehearsal and the purge, the record, stamping, the settings copy, the backfill and its undo) were rehearsed against the emulators with the made-up projects `demo-live` and `demo-scratch`, from `main` `33782fbd1` and again (steps 15 to 17) from the spine `de2c5adbe`. The fixes are on the fresh-start runbook (sections 2, 3b, 3c, 4a, 4c, 4d, 5b2, 5b3, 5c) and the Steps page (steps 11, 16, 17, section 5 item 2). Section 4 of the record names what would stop the owner's agent on the day. First among them: R1 is not cut, so no backfill can run in December.
- **2026-12-19: R1 is cut** as `slice-patches/R1.patch` ("Cut R1", relayed by the lead, 2026-12-18; cutting is not a yes to merge, release or any backfill run). Base `main` `3a99478de` (tree `4807bc9dc`). Two commits: `31fc3a951` (the change) and head `cf955a20d` (the switch ledger's boxes). Head tree `055b53a67893b28ae72f9d28320f31af3337fcd0`. Patch sha256 `21fbd892f83ae30bccfb5c89d67f40e37a1505dcb4d1de24508657c72b7dbb85`. 51 files.
  - What it changes: `stampNewWrites` and `dualWriteDistrictSettings` on, the other seven switches off. The operator tools' emulator-only stamping variable may also say "off", still refused outside the emulator and for any project that is not demo- (the lead's ruling (a)). Tests that measured every switch off now stand both in as off, with their tables unchanged; new checks cover R1 as shipped.
  - The R6 rule, in the notes (`docs/plans/switch-ledger/notes/r1-stamping.md`): no second district's record may become active while stamping is on and `scopeJobWalks` is off. Two-district rehearsal step 3b2 now shows line 9 not ready for that reason.
  - Gate on the head's code: platform and tools 23,373 tests (23,369 pass, 0 fail, 4 skipped as before), rules, lint, both builds, the switch ledger, and all 31 emulator suites, one at a time: all exit 0.
- **2026-12-19, the lead's item after R1: the two gaps the purge's yes depends on.** Both are now written as operator steps, rehearsed where the emulators allow (December-steps rehearsal, section 6).
  - **(a) Creating the scratch project** (fresh-start runbook 2a and 2b; Steps page, step 11). The export is copied into a bucket of the scratch project, so the live bucket's permissions never change. Sign-in must be turned on, because the purge's plan asks it about every student. There are two read-only checks before 4b. The vouch's nine decisions were rehearsed with a stand-in network.
  - **(b) The sign-in accounts** (runbook 1b; Steps page, steps 10 and 13). Restoring the database alone brings back ID-and-PIN students. Google-linked students come back on new accounts that deactivation cannot reach (rehearsed). The student-accounts file restores their old ids (rehearsed with the Admin SDK in the CLI's place).
  - Three code findings for the lead are in the rehearsal record, 6.3. Google's documentation could not be read from this container.
- **2026-12-19: R1 is TAKE** (audit two, nothing owed; its record is `c8072f4a9` on `claude/lane-audit-two`). The owner's two decisions on the accounts file and the scratch project are written in as decided (`9df2d019`, audit three CONFIRMED).
- **2026-12-19: DEACT is cut** as `slice-patches/DEACT.patch`, seven commits on `main` `a53a3ab0d`: head `b13235217`, tree `798228e7b`, sha256 `a686475cb846f00044a25d208b0c703011decdf27d2da1d0c5bee01f8d524f7d`. The lead's request was no new function, no rules change, and nothing on the first load.
  - 1+2 (`c12d37f0`): deactivation reports only what it really did (`accountsNotChanged`). The Google sign-in, the student-labelled token and the Google link refuse a deactivated roster row with the ID-and-PIN sign-in's own words.
  - 4(a) (`4edb3e39`): the ID-and-PIN account's sessions end on deactivation. It is revoked, never disabled.
  - 4(b) (`03be6005`, `db6c8284` its emulator test, `f89317ca` a fix to how it gets the district): a Google account whose directory id is gone is found by its address, and changed only when it is certainly the student's. Reactivation turns it back on. Dropping 4(b) drops these three commits and their ledger entries.
  - 3 (`afe49abf`): the purge's dry run, run, receipt and `--verify` total and print the sign-in accounts deleted, with "at least" when the count may be short.
  - Ledger (`b1323521`): 16 hunks, 15 fixes (d) and one comment (c). Notes: `docs/plans/switch-ledger/notes/deactivation-truth.md`.
  - Gate on the head: platform and tools 23,416 tests (23,412 pass, 0 fail, 4 skipped), rules 398/0, lint, both builds, the ledger, all 31 emulator suites one at a time (377 tests, 0 fail), and the 21 steps of the CI tools job. The callable-isolation tables are unchanged.

- **2026-12-19: R2 is cut** as `slice-patches/R2.patch`, stacked on R1 (#830's head `d17e41243`; apply R1 first). "Cut R2, R3 and R4" (the lead, 2026-12-19); cutting is not a yes to merge or release. Two commits: `e63591c54` (the change) and head `0599763ae` (the switch ledger's boxes). Head tree `0935b1b4d947f57c4d5ae067bf62d528b00e45bc`; `git am` on `d17e41243` gives the same tree. Patch sha256 `7e1080e280042218cc2eb2658f23cbd32cb533d92698b212834548a372968fd9`. 55 files.
  - What it changes: `issueDistrictClaim` and `requestDistrictFromAccount` on. Every sign-in path adds `district` to the claims it writes. A request from a caller with no label is in its own staff record's or roster row's district, read once a minute per instance. A trigger is in its record's district, through its class.
  - Tests that measured every switch off now stand R2's two in as off as well, with every table unchanged (`callableIsolation.expected.json` and `touchedBeforeRefusing.expected.json` byte for byte). The wrapped modules' proofs also run every case as shipped and pin each difference.
  - The owner's go-ahead is G4, not yet asked. G4's wording names only the sign-in label; the question should name `requestDistrictFromAccount` too. Notes: `docs/plans/switch-ledger/notes/r2-sign-in-district.md`.
  - Preconditions found: a trigger does not run for a record whose class has no district, `listClasses` leaves such a class out, and readiness line 12 becomes not ready. So every class and staff record must be stamped first (lines 3 and 14).
  - Gate on the head: platform and tools 23,411 tests (23,407 pass, 0 fail, 4 skipped), rules 398/0, lint, both builds, the ledger, all 31 emulator suites one at a time (386 tests, 0 fail), and the 21 steps of the CI tools job: all exit 0.
- **2026-12-19: DEACT is TAKE** (audit two, nothing owed in code; its row is `8adf88a2` on `claude/lane-audit-two`). Owed in words, on the lead's ruling: the owner-facing "cannot sign in at all, by any route" must carry the exception below. The follow-up that closes it does not hold DEACT.
- **2026-12-19: R2, R3 and R4 go to audit four** (`claude/lane-audit-four`, the lead's routing), not audit two.
- **2026-12-19: R3 is cut** as `slice-patches/R3.patch`, stacked on R2 (`0599763ae`; apply R1, then R2, then R3). Two commits: `79ef5a9f` (the switch) and head `16939444` (the ledger). Head tree `5282fe243b5483e0adb07b5a71d41c774320a9b6`; `git am` on `0599763ae` gives the same tree. Patch sha256 `666e077065f4a96157d0c8a6c0b630ba3a219c7cededc68977a74a3d0127614f`. 8 files.
  - What it changes: `BROWSER_CARRIES_DISTRICT` on. The production build makes the browser's 22 creates and whole saves carry `district` from the signed-in person's own token, and only when the token carries one. The rules in force today accept these records with or without it.
  - First load (`npm run budget:exact`, on against off): sign-in unchanged; student 690.5 → 691.1 KB gzip; teacher 802.7 → 803.3 KB. Both are within the baseline.
  - The by-hand check against the emulators, with the switch built in: `slice-patches/switch-on-checks/r3`.
  - Gate on the head: platform and tools 23,411 tests (23,407 pass, 0 fail, 4 skipped), rules 398/0, lint, both builds, the ledger, all 31 emulator suites one at a time (386 tests, 0 fail), and the 21 steps of the CI tools job: all exit 0.
- **2026-12-19: R4 is cut** as `slice-patches/R4.patch`, stacked on R3 (`16939444`; apply R1, R2, R3, then R4). Three commits: `4e944441` (the switch), `5c78a571` (the ledger), and head `c1a71e57` (notes: a class without district leaves the teacher's lists, its students stay, intended under decision B). Head tree `d940e87e5a10cf20cfb689959f79ee52e05403e3`; `git am` on `16939444` gives the same tree. Patch sha256 `516a581e6c97d052d3d919ea1f171ece043d8ee8835d1b7d867b79383c629465`. 6 files.
  - What it changes: `QUERIES_ASK_BY_DISTRICT` on. The seven role-wide lists ask `where('district', '==', <the token's district>)`, and only when the token carries one. Session hydration waits for the token first (2 to 4 ms measured).
  - First load: teacher 803.3 → 803.4 KB gzip; sign-in and student unchanged.
  - The by-hand check: `slice-patches/switch-on-checks/r4`.
  - Gate on the head: platform and tools 23,411 tests (23,409 pass, 0 fail, 2 skipped), rules, lint, both builds, the ledger, all 31 emulator suites one at a time (386 tests, 0 fail), and the 21 steps of the CI tools job: all exit 0.
  - **R2 is being re-cut** on audit four's verdict (TAKE WITH CHANGES) and the lead's rulings. Then R3 and R4 are restacked on it by cherry-pick, with the same diffs and new hashes, and gated again.
- **2026-12-19: R3 verdict from audit four: TAKE WITH CHANGES** (rows at `c7e9c1e3e` on `claude/lane-audit-four`). Owed before release, not a change to the patch: one run of the browser journeys against a build with the switch on. CI builds only the off path today. The evidence will be the restroom lane's switched-on harness, run on the re-cut stack.
- **2026-12-19: readiness line 16 is cut** as `slice-patches/LINE16.patch`, on main (`35c59ffca`; it merges cleanly on `1a5ef9f309`). One commit, `b5534b3715`, tree `6d0580d385d069c986afec4329995ffb887a1f86`. Patch sha256 `20afe276bab30b3348eafd91ace6b8814177ac10f49b6279d7fac6966ac5be0a`. 3 files. It goes to audit two.
  - What it does: the readiness tool gets a new read-only line 16. It counts student records whose class names a class with no district. It shows NOT READY above zero, or when the count could not be made, whatever the switches are. It writes nothing, and nothing a teacher or student sees changes.
  - Why: with R2 on, such a student's sign-in is refused and the class's grade triggers do not run. This line shows that before the release.
  - Gate on the commit: platform and tools 23,405 tests (23,403 pass, 0 fail, 2 skipped), rules, lint, both builds, the ledger, all 31 emulator suites one at a time (375 tests, 0 fail), and the 21 steps of the CI tools job: all exit 0.
  - **Audit two: TAKE, nothing owed** (2026-12-19). A follow-up nit: `roster === undefined` should be `roster == null`, so a null fact reads "not counted" instead of throwing. Nothing passes null today. The audited patch is left as it is.
- **2026-12-19: the owner accepted** R3's +0.6 KB first load, and the wording for R4's row 8 (relayed by the lead).
- **2026-12-19: the DEACT follow-up (parts 1 and 2) went to the people-writer lane**, with the lead's conditions. This lane does not build it.
- **2026-12-19: readiness numbers agreed with the roles lane.** 14 (anchors) and 15 (restroom pass) are the spine's, 16 is this lane's, and the roles lane's two become 17 (school administrators) and 18 (district administrators).
- **2026-12-19: R1 is re-cut on main `0b74d2ebec`** (the lead's ruling: R1′ is the base for R2 to R4, built from new commits). `slice-patches/R1.patch` now holds it. Commits `b1c3ede644` (the switch) and head `c1437b1127` (the ledger). Tree `ed828cb4351f37243bd4861946931f9a6466779e`. Patch sha256 `481458552d86903c68d1ebd04277cce6acf6fd92fe8be2c0a9b98e30e2054522`.
  - Why: main's #833 changed the same lines of `tests/platform/districtJobWalksSwitch.test.mjs` (it adds `...CARRIES`). Its ledger file also conflicted.
  - The difference from the old R1 (`d17e41243`): 8 test lines carry `...CARRIES` beside R1's `stampNewWrites: false`. Nothing changed in `functions/` or `src/`. The ledger keeps every one of main's entries plus R1's four (2 (a), 6 (c)).
  - The lead brings draft #830 to this tree by adding commits, once audit four takes it.
- **2026-12-19: R1′: audit four TAKE, nothing owed** (row `ca3c23ebf` on `claude/lane-audit-four`).
- **2026-12-19: R2 is re-cut on R1′** (`c1437b1127`; apply R1′, then R2) as `slice-patches/R2.patch`, on audit four's verdict and the lead's rulings. Head `2a08b87a56`, tree `befd7186d9ed6b5bed2a43f995d340b44d678632`. Patch sha256 `d46a379016dd868914b527058b7beb4f45b3c69681ade391cb41edbfea9d93e1`. 7 commits: the old four (cherry-picked), `db604a3cc6` (a student's district from their class, and the "try again" answer), `5d77a37026` (its ledger), `370c0b6249` (a ledger prune), and `2a08b87a56` (tests main added before R2).
  - **When released:** every sign-in gets its district. A student's district is their class's, never the roster row's. A student in no class, or in a class without a district, cannot sign in. A failed read of an account's own record says "try again". **Before release:** the owner's G4 (not given; he waits for this audit), readiness lines 3, 12, 14 and 16 READY, and #839 on main (it is). It writes sign-in labels to accounts as people sign in. It does not change the rules.
  - **The sites audit four asked to see**, each naming R2's switches off with no assertion changed. The sweep (commit `a5b50afc03`, was `20898d4e88`):
    - `tests/platform/districtSignInClaims.test.mjs`, ISSUING;
    - `platformRoles.test.mjs`, lines 189 and 205;
    - `sharedSettingsStep3.test.mjs`, 259 to 262;
    - `signInUnderClaimRequired.test.mjs`, K13b;
    - `staffRecordStampAtSignIn.test.mjs`, 46, 58, 67 and 79;
    - `studentSignInDistrict.test.mjs`, 222 and 267.
  - **On the new main** (commit `2a08b87a56`):
    - `unissuedDistrictRefusedFirst.test.mjs`, its three off cases now say "as before R2";
    - `latePassFinish.test.mjs`, the account-record reader is stood in;
    - `districtWrapped{Accounts,Authoring,Functions}`: the as-shipped pins add #839's up-front refusals. Each pin has a comment, and each such case is checked to write nothing.
  - **What a class-derived district changed** (commit `db604a3cc6`): the as-shipped fixtures stamp the student's class, each beside a refusal for an unstamped class. The integration seeds' classes carry their district. In two-district-rehearsal, 3d and 5a4: a refused PIN sign-in now makes no sign-in account. The commit message and the notes say more.
  - **Gate on the head:**
    - platform and tools: 23,501 tests, 23,499 pass, 0 fail, 2 skipped;
    - rules, lint, both builds and the ledger pass;
    - all 31 emulator suites, one at a time: 389 tests, 0 fail;
    - the 21 steps of the CI tools job: all exit 0.
    - The emulator suites ran on `370c0b6249`; `2a08b87a56` changes platform tests only.
- **2026-12-19: R2 re-cut: audit four TAKE WITH CHANGES.** Owed: the grades create rule does not check `classId`, so a teacher can create a roster row in another district's class. Three routes are with the lead for a ruling.
- **2026-12-19: R3 and R4 are restacked on the re-cut R2**, with the same diffs.
  - **R3:** `slice-patches/R3.patch`, head `673274cd4c`, tree `821e1513c9746a41af71ddc5fb578ffd17dd5f5a`, sha256 `a7b4291a2d83d815637fe3a74f8184c5b5ed4f637c9423d33554e669a1be2505`. Its patch-ids equal the old R3's.
  - **R4:** `slice-patches/R4.patch`, head `3fadde652b`, tree `a99a9f1b66aa6ff1f5e1a589aba7bda027533661`, sha256 `f5ebb4107b204ebee0c7e7dc45e5da53c2156e887b82b9383674546f8ddbd274`. Five commits: the old three, plus `092a617b29` (row 8, the owner's wording, behind the switch) and `3fadde652b` (its ledger and notes).
    - The switch commit's added and removed lines are the old ones; only the context shifted. The other two old commits' patch-ids are equal.
  - **Gate on R4's head:**
    - platform and tools: 23,507 tests, 23,505 pass, 0 fail, 2 skipped;
    - rules, lint, both builds and the ledger pass;
    - all 31 emulator suites, one at a time: 389 tests, 0 fail;
    - the 21 steps of the CI tools job: all exit 0.
  - R3's head was not gated on its own (the lead's ruling: one full gate on the final head).
  - Still owed before release, for R3 and R4: one run of the browser journeys with both switches on (the restroom lane's harness).
- **2026-12-19: the January order's check before R2** is `slice-patches/JANORDER.patch`, on main `0b74d2ebec`, commit `0fb19a1d21`. Patch sha256 `db5b9fdd2648ce33ea45112eaa5bfcb61371ba471c69ca3648f5abd81e2c75e5`. It goes to audit three. G 26 now names readiness lines 3, 12, 14 and 16 READY, with why each, and the "try again" answer.

## DEACT's stated exception: a student-labelled account the server could not turn off (proposal, 2026-12-19; no code)

**The gap (audit two).** The browser asks `resolveSignedInRole` only when the token has no role or is a teacher's (`src/auth/AuthProvider.jsx:126`). Deactivation sometimes cannot turn off a linked Google account: the address lookup refuses (more than one account, unverified, staff, another student's, another district), or the request's district is not known. That account then keeps its student label and its refresh tokens. Its next Google sign-in, or any open tab, goes straight in. The Firestore rules never read the roster row's status, and no callable checks for revoked tokens. Everything that reaches the database directly is therefore open until the account is turned off.

**The ways to close it, each with its cost:**
1. **The browser asks at startup for students too.** One condition in `AuthProvider` (`claims.role === 'student'` also calls the existing `resolveSignedInRole`). Its student-labelled branch already refuses a deactivated row (DEACT 2b), and the browser then signs out.
   - Cost: one callable per student sign-in or page load, about 0.2 to 1 s and more on a cold start, before the student's screen. One function call per load is billed.
   - First load: a few bytes, since the function is already imported.
   - Limits: closes startup only. An open tab works until its token ends (up to an hour), and a hand-made client is not stopped.
2. **The server turns the account off when it refuses it.** When the student-labelled branch refuses a deactivated row, the account is certainly the student's: its own claims name this studentId. So the server disables it and ends its sessions there.
   - Cost: two Auth calls, only on the refused path. Nothing for an active student.
   - Pairs with 1: the first startup after deactivation turns the account off for good.
3. **The rules read the roster row's status.** A `get()` of `grades/<studentId>` in the student rules.
   - Cost: one billed read per student request that the rules check. It counts toward the rules' limit of 10 reads per request, and adds latency to every student read and write.
   - This is a rules change: it goes with the rules promotion and through the owner's rules release.
   - It is the only way that also closes the hour an ID token stays valid and stops a hand-made client.
4. **A server-side check where a student's session is first used**, for example in the callables students reach.
   - Partial: most student work goes straight to the database under the rules, so this covers only callable paths.
   - Cost: one roster read per callable call.
5. **Make the administrator's message block until the account is turned off.**
   - Closes nothing. It only makes the gap visible, and the administrator has no tool to turn off a named account (the Firebase console is the owner's).
   - The message already names each account that was not turned off and why.
   - Cost: a screen change.

**Recommendation.** 1 and 2 now, as one small slice after DEACT: no new server function and no rules change. The cost is one existing callable per student startup; measure it on the scratch project before release. 3 goes into the rules promotion, as the complete fix. Neither 4 nor 5 is worth it alone. Until then, the PR body states the exception, and the administrator's message names the account and the reason. Telling the owner when he sees that message is the way round it.

**A new server function?** None of 1 to 5 needs one, so there is no list for the owner. Option 2 changes `resolveSignedInRole`, an existing function. Option 3 is a rules change and needs the owner's rules release.

## The owner's decisions since (relayed by the lead, 2026-12-18)

- The release is run by the agent in his own terminal, under his word there (the operator plan is written for that agent).
- #815 merges after the release.
- Nothing else merges before the release unless he names it.
- `main`'s CI on the candidate `33782fbd1` is all green (read by the lead at 02:49 UTC: 89 passed, 3 skipped, none failed).

## After the release: the script changes (proposed, not built)

The owner's answer 5: documents now, scripts after the release. Each of these waits for the lead's word, because each changes an operator tool. Details and the reasons are on the readiness page, section 2.

1. **The report's rules way back.** Change the one string `rollbackSteps().rules` in `scripts/lib/releasePlan.mjs` to print, with the report's own base commit:
   `git checkout <base>` then `MATHMASTER_DEPLOY_ALLOW_BEHIND_MAIN=1 node scripts/release-firebase.mjs --execute --only rules,hosting`
   instead of the raw `firebase deploy --only firestore:rules`. Pin it in `tests/platform/releasePlan.test.mjs`. It changes what the report prints, not any deploy.
2. **The five raw rules deployers.** Recommendation: each refuses with one message, "This is not a release route. Use node scripts/release-firebase.mjs (Deploy guide, Block 2)."
   - `npm run deploy:path-admin` (`package.json`): Path build and sync, `firebase deploy --only functions:path-admin,firestore:rules`, Hosting. The tool's route: `--only path-admin`.
   - `npm run deploy:persistence` (`scripts/deploy-persistence.sh`): rules and indexes raw (line 97), stop until the indexes read ENABLED, persistence functions by name (line 151), access check, Hosting. Refusing loses its index gate; the tool has none (a gap if a later release needs one).
   - `npm run deploy:response-inspector` (`scripts/deploy-response-inspector.sh`): rules raw (line 39), its functions by name, Hosting.
   - `npm run deploy:question-family-recovery` (`scripts/deploy-question-family-recovery.sh`): rules raw (line 50), its functions by name, access check, Hosting.
   - `scripts/deploy-v5-preproduction.sh`: secret check, `npm ci`, V5 gates, build, every function in groups, rules raw (line 78), Hosting, HTTP 200. `tests/platform/v5PreproductionDeployHelper.test.mjs` pins its steps and changes with it.
   The other choice: keep each, with a loud warning and a typed confirmation.
3. **The provenance check's last line** (`scripts/lib/deployProvenance.mjs`, about line 145; found in the rehearsal). Under an override it still says `Provenance OK — this build contains every commit on origin/main`, and when CI could not be read (a 401) it says `this commit has not passed CI`. Each should say what actually happened.
4. **`--continue-after-function-failure`.** The flag names the functions it accepts (`--continue-after-function-failure=<name,name>`); the tool refuses unless that is exactly the set that failed, refuses outright if `platformBuildInfo` did not verify or browser access failed, and records the accepted names in the report.

## Not done here

- No deploy, no `firebase` or `gcloud` command against any real project. The one `--execute` was against the stand-in id `demo-mm-rehearsal`, with stand-ins in place of the Firebase CLI, `gcloud` and the production reads, and every stand-in refused any other id (the rehearsal page, section 1).
- `scripts/check-deploy-provenance.mjs` could not read GitHub's CI API through this container's proxy (HTTP 401); `main`'s CI state was read with `gh api`.
- Nothing in production was read: the live rules (step A), the settings documents, live Live Challenge rooms, IAM bindings, Cloud Shell's tools.
