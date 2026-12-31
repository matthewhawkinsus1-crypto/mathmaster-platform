# Lane: a second district from nothing (track 1): status

**Branch:** `claude/lane-t01-second-district`. **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December 2026. **Reports to:** the lanes lead.

## Now (31 December 2026, 15:02 UTC)

| Piece | State |
| --- | --- |
| The walk and its list | Done, the whole first day included. `slice-patches/second-district-from-nothing/LIST.md`, 22 places. The teacher's screens at a phone's size walked too: nothing runs off the side |
| **02 and 03, a pair on the bare base** (`e0e6a530627c` to `2f9f1541bc78`) | Audit: TAKE, both, switched off, and the pair's trees confirmed. **READY.** The whole unit suite on the pair's end tree: `tests/platform` 25,569, 25,567 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165. Ledger 0, lint 0 |
| 01 | **HELD: needs the integrator's go-ahead by file (lane-rules line 100).** It changes three district tools under `scripts/`; this lane cut it without asking, and has said so. Audit: TAKE WITH CHANGES (one test, two comments), not made while it is held |
| **04, then 04b, on the line's posted end** (`d2941fbe7e47` to `1708f613660d`) | Audit: **TAKE** for the usual view, switched off. **READY.** Runs below. Keep its switch off until the server's gates are in |
| **05, then 05b (item 16), after 04b** (`1708f613660d` to `d2ab67577e74`) | Audit: **TAKE**, switched off. The integrator's go on `NewTeacherHome.jsx`: given 31 December, switched off. **READY.** Runs below |
| 06, then 06b (item 20), after 05b (`d2ab67577e74` to `a990b1c1b33a`) | Audit: **TAKE**, switched off, the rig included. **Needs the integrator's word on `TeacherWorkspace.jsx:560`; not to be applied before it.** Nothing owed but that word |
| GRADEBOOK-COUNTS-BELOW-BY-THE-DISTRICTS-PASS-MARK (item 18), on the bare base | **Cut again** after the audit (TAKE WITH CHANGES: the colours did not follow): sha256 `9cb2722ba1b4`, tree `9eaa8bb79d67`; withdrawn: `06d8686b6a75`. Red first, 12 breaks red, 11 near files pass, ledger 0; switch-off build the same, first load 0 / 0 / 0. Audit: TAKE, switched off, the rig included. **READY.** The whole unit suite on its end tree: `tests/platform` 25,570, 25,568 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165 |

**Corrected, one landing:** 04, 04b, 05, 05b in one merge onto the line's end `d2941fbe7e47` FAILS the switch ledger; 04 and 05 without the two "b" files pass. The pass mark passes from `ad2e1ba374aa` and fails from `9c9f13f819e7`; a records-only file mends that. No code changed. Which files for which landing: the table in the patches' `README.md`.

One matter with the lead, detail with the owner.

## Light check on the new main, `39c9edb0c258` (tree `64c2a6711931`)

No recut, no whole suite, no build, no browser. "The joined end" is a scratch tree: main, the line's tip `7867fcc5e`, and the line's patches 54 to 61 (57z8, a browser script, left out: it does not apply there), with main's copy of the three switch-ledger records that conflict.

| Set | Applies unchanged | Tree | Ledger, one step | Near tests |
| --- | --- | --- | --- | --- |
| 02, then 03 | yes, on main | `8a733a1d59e2`, `703c285bc234` | 0 from main | 81 files, 1,102 of 1,102 |
| 04, then 05, no "b" files | not on main alone, never cut for it; **yes on the joined end** | `a7d065bea087` from `803b37872d84` | 0 from the joined end | 152 files, 1,647 of 1,647 |
| The pass mark | not on main alone, as before; its code applies on the joined end, its one ledger record does not | | not run | not run |
| 01 (held) | yes, on main | `b8a85810232b` | not run | not run; this merge also changed the two-district rehearsal, which 01 changes |

First load: no file these patches change was changed by the merge. The merge changed `src/platform/district/ownSettingsSwitch.js`, so the base's own numbers should be measured again.

The auditor, 31 December, on `de2dedefdbc9`: TAKE on both records-only files.

## The patches

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| 01 OPERATOR-TOLD-WHAT-THE-RECORD-DOES | `00ccb65ca997` (withdrawn: `c1fd017dc014`) | `e0e6a530627c` | `13770d3a1276` |
| 02 ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT | `d9b1be506ae8` | `13770d3a1276` | `d2c783723b10` |
| 03 NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE | `ba1c93cb80c6` | `d2c783723b10` | `eb959001d565` |
| 04 ON-THE-TRIAL-NEW-DISTRICT-SAYS-WHAT-IS-TRUE | `aa7ceb8b8a88` | `613edd3ebc52` | `0b0138ce10a4` |

Full sums: `slice-patches/second-district-from-nothing/SHA256SUMS`.

## Run, 01 to 03

- **The whole unit suite, on `54924363e6a8`** (01 before its note said "within a minute"; two files differ, a tool's sentence and its test): `tests/platform` 25,556 counted, 25,551 passed, 2 skipped, and 3 files killed when this machine ran out of memory (`districtWrappedGrading`, `districtWrappedLiveChallenge`, `districtWrappedMathPath`: up to 4 GB each, four at once). Each passed alone on the same tree: 8 of 8, 6 of 6, 6 of 6; and on the bare base. `tests/tools` 2,165 of 2,165.
- **On the new end tree `eb959001d565`:** the four test files nearest the change, 72 of 72; two-district-rehearsal 28 of 28; district-records 7 of 7; lint 0; ledger 0 in one step.
- **District-readiness suite** 14 of 14, and the ledger from the chain's end `9c9f13f819e7` 0, both on the earlier tree.
- **Switch off:** 830 built files, 0 differ. First load 138,273 / 663,035 / 789,202 before and after.
- **Switch on,** sealed rig: right. **Breaks:** 14, all red.
- **CI's browser jobs:** `district-id` and `real-rules-browser` passed, on the earlier tree `54924363e6a8`. The planner names 72 more, not run, by the lanes lead's word.

## Run, 04

- **Switch off:** 744 built files, the same. First load 133,820 / 628,908 / 758,421 before and after. **Switch on,** sealed rig: both sentences right, and today's administrator reads theirs as before.
- 36 near test files passed; `switchLedger` 14 of 14; ledger 0 from 33b; lint clean on its files. **Breaks:** 6, all red.
- Its whole unit suite and its browser jobs: with 05 and 06, below.

## Run, 04 to 06b on the line's posted end

All on the end tree `a990b1c1b33a` unless said; 04 to 05b alone was not run by itself, 06 being one line that acts only with two switches on.

- **CI's browser jobs, sealed rig: 17 run, 17 passed.**
- `accessibility-certification`: `browser-accessibility-keyboard-and-names`, `browser-accessibility-new-teacher-view`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-teacher-large-text/1`, `browser-teacher-large-text/2`, `browser-teacher-large-text/3`.
- `full-platform-suite`: `real-rules-browser`.
- `student-teacher-journeys`: `app-urls`, `district-id`, `polish-screens`, `polish-screens-2`, `teacher`, `teacher-case-review`, `teacher-drafts`, `teacher-new-view`.
- **Switch off:** 746 built files, 0 differ. First load 133,820 / 629,041 / 758,593 before and after.
- 153 near test files, 1,649 tests, 0 failed. Lint 0. Ledger 0 after each step, counted from main `23f5bdcca`; from the line's end it is not (see "Corrected" above).
- **The whole unit suite was run over the trial's 33b, not on this tree** (tree `1f9523bdba33`, the same three patches): `tests/platform` 25,707, 25,705 passed, 0 failed, 2 skipped; `tests/tools` 2,165 of 2,165.
- **57 browser jobs the planner names, not run.** Why: it names nearly all of them for one file, `src/SignInAccess.jsx`, and with the switches as shipped the built site is the same byte for byte. **It is not because none opens a teacher's screen: some do** (among them `private-controls`, `question-editor`, `honors-ccmr`, the two `pass3-student-journeys`, `browser-readability`). The 57:
- `accessibility-certification`: `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-ratchet`, `browser-focus-not-obscured`, `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`.
- `interactive-capability-certification`: `certify/capabilities`.
- `student-pass3-emulator-journeys`: `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-live-challenge-shell`, `pass3-systems-rush-screens`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`.
- `student-runtime-browser-gates`: `pass3-secure-screens`, `pass3-student-screens`, `pass3-student-screens-2`, `radical-step-algebra/misses`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-workshop`, `response-formats`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`.
- `student-teacher-journeys`: `accommodation-review`, `every-question-renders`, `honors-ccmr`, `pass3-student-journeys`, `pass3-student-journeys-2`, `private-controls`, `question-editor`, `radical-server-grading`, `restored-draft-focus`, `step-algebra-operand`, `student`, `student-grade-journeys`, `student-replays`, `student-representations`, `student-teaching`, `submit-and-finish`, `teams-family-emails`.
- `theme-certification`: `browser-readability`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`, `forced-colours/desktop`, `forced-colours/phone`.

## Known from this track

- Before running emulator suites side by side, give each its own network: they share default ports, and knock each other over.
- Four unit shards at once need more than 15 GB: the `districtWrapped…` files meet.

## Questions for the owner (sent to the lanes lead)

1. May the screens use a district's own words for its term and its class period ("quarter", "block") where they now say "marking period" and "Period"? Recommended: yes, for new districts only; the current district's words stay.
2. May a new district's administrator add students by pasting a list, instead of one at a time? Recommended: yes, once the pasting screen has been walked in a new district.
3. May the sign-in page stop naming Google Classroom, since a new district may not have it? Recommended: yes.

## Verdicts

- **The auditor, 30 December, on `d3d103523`** (`docs/handoffs/lanes/audit-t01.md` on `claude/lane-audit-t01`): 02 TAKE and 03 TAKE, both switched off; 01 and 04 TAKE WITH CHANGES.
- **The same, on `e7a7b5199973`:** 04 TAKE for the usual view, 05 TAKE switched off, the pass mark TAKE WITH CHANGES (made above). Its whole-suite run on 01 to 04 together is done, with no red from the patches.
- **The same, on `ea2a74f980db`:** the pass mark's second cut TAKE and 06 TAKE, both switched off, driven on the rig together with 02 to 05.
