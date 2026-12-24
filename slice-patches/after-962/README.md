# Set A, for the main it lands on

The lead's order, 24 December 2026: #954, #988, #990, `LATE-ANSWER-MOVES`, `HOME-SAYS-LATE-ANSWERS-WAIT`, #955, #960, #962, then set A. That main was rebuilt here, tree `2ce0d630789f14ab7cd8784d365afe4c96fc1888`, as the blank-submit lane also states. **Land the file here, not the one in `after-928/land/`.** Apply with `git am`. If main's tree is another one on the day, tell this lane first.

**How that tree was made.** `1429c922c794` (#928, #954, #988); the screens lane's three joins on it, which give their `7af5218d1f9b`; then `STUDENT-PURGE-SPEED-after-988.patch` (`60d19b1ca49c`), `LATE-ANSWER-MOVES.patch` (`7d2f2210507c`) and `HOME-SAYS-LATE-ANSWERS-WAIT.patch` (`7453e1fca5ec`). They apply without a clash.

| File | sha256 | Tree after it |
|---|---|---|
| `A-FILES-1-TO-4.patch` (here), 4 commits | `52e2d22c9925844397aabea254b3253eae98d9eccfb3c8bf3388a872d836a996` | `6cb11930929df176ae3429bdccfeef9ed10db8ff` |
| `../after-928/land/B-FILES-5-TO-7.patch`, as it is | `dfdcc6c54d2a…` | `da1cc305da3abe62b56acc3801b9270df1e9ea9b` |
| `../after-928/next-two/8-…`, as it is | `48d28bc7f750…` | `36ca8789ccf9f54bb5683fecaaed1b4c2a15aa1e` |
| `../after-928/next-two/9-…`, as it is | `00efe44a4a0d…` | `6863b63fab7b0a9aeee5801d5fff1c801281ad62` |

## The joins: five source files, both sides kept

| File | Meets | How |
|---|---|---|
| `workspaceAssignmentActions.js` | #960 | #960's words, "Assigned in MathMaster", told after "Published" like the other Google Classroom notices |
| `ClassesAdmin.jsx` | #954 | Its import of `classTwin` and this set's `useRef` stand side by side |
| `LessonPreflightModal.jsx` | #954 | This set's `ref` on the footer; inside it, #954's rule that a phone says "Ready to create" only on the last step |
| `ProctorLiveMonitor.jsx` | #954 | This set's buttons; #954's rules (`proctorSessionControls`) for when Unlock, Pause and +5 min show. Submit as before |
| `AdaptivePreview.jsx` | #954 | Both imports |

`HOME-SAYS-LATE-ANSWERS-WAIT` changes `NewTeacherHome.jsx` and `homeModel.js` too; both merge by themselves, with one ledger record joined.

One browser check follows #960's words: `publishedComesFirstJourneys.mjs`. The other conflicts were ledger records: two boxes are joined (`ProctorLiveMonitor.jsx`, `workspaceAssignmentActions.js`).

| Check, on tree `6cb11930929d` | Result |
|---|---|
| Ledger: A, B, 8, 9, each on the one before | Exit 0 |
| Lint; color check; build; first-load budget | No errors; pass; builds; within baseline |
| First load of A over that main, as downloaded | Sign-in 6 more, student Home 172 fewer, teacher Home 412 more |
| 19 browser checks, on the cut before (tree `0bb41a1a240a`, without `HOME-SAYS-LATE-ANSWERS-WAIT`) | Pass |
| 139 platform tests of the new teacher view | Pass |
| Five browser checks: `leftTheLesson`, `publishedComesFirst`, `proctorSubmit`, `newTeacherViewParity` (108 journeys), `journeys` | Pass |
| Full platform run | 23,250 tests, 23,248 pass, 0 fail, 2 skipped (they need the emulator) |
| Tool tests | 2,051 of 2,051 |
| Emulator suites | Not run by this lane |

## With #988's added line

#988 gained one line in a browser test's stand-in (`classRewardsQaClientStub.js`) after these runs. No file here touches it, and all apply unchanged. The trees are then: main `fe80a054c4ce19cc43c6b9030189011f1597ca2b`; A `c8c7f3daa0b0b8f90c34019446260c81ce04a128`; B `f69bcb52526fcca90289b1fc75a1757d0af1e625`; 8 `9911336d70334ae70f97b9a15680195146949123`; 9 `09e521dae82104a30d48d15d41b9aa14e0de26f3`. The checks above were not run again for that line.

## If the owner says no to `HOME-SAYS-LATE-ANSWERS-WAIT`

Main is then tree `0f7be71e27d07814895e4fc5bca54792e5da2abd`, and `if-home-line-is-refused/A-FILES-1-TO-4.patch` lands in place of the file above: sha256 `87c952e4fd9aa05a0b65a0526a855ecaa30c23751c56c1fdd408660a5d09274b`, tree after it `0bb41a1a240abd7840345475c0ad6806a577bd48`. B, 8 and 9 go on top as they are: `83391452c8ff`, `59201a6ef3ff`, `b3ee4b4e176d`. The ledger is clean and 19 browser checks pass on it. Full platform run: 23,247 tests, 23,245 pass, 0 fail, 2 skipped; tool tests 2,051 of 2,051. `newTeacherViewParityJourneys.mjs` has no finished run on this cut. Audit nine read its joins and found them right.

## Audit nine, 24 December 2026

Set A (`52e2d22c9925`): TAKE, nothing owed. Its full platform run on A, B, 8, 9 and the accessibility patch W together, tree `07b80a7735ff`: 23,258 tests, 0 fail, 2 skipped. 17 browser journeys and 29 of 29 accessibility cases pass there too. B, 8 and 9 have nothing owed in the code. They wait for the owner's yes.
