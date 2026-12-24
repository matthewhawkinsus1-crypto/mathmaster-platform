# Every browser job on #954's head

Head `19680aa779e2`, 24 December 2026, on one four-core machine, each job by its own steps from its workflow file. **87 jobs: 82 passed in full. 5 have one red step each, and each of those steps is also red on plain main `60a4f37aa` on the same machine and green on GitHub for that main.**

| Red step | Jobs | Why it is not #954 |
| --- | --- | --- |
| The forced-colours walk finds each planted defect (`math-fixed-colour`, light) | the four forced-colours jobs | Red 8 of 8 on #954 and 8 of 8 on main here. GitHub installs Playwright 1.55.0; this machine has 1.63.0, the likely cause. The walk over the real screens passed in all four. |
| Graph Feature Rush played whole (`inequality-phones`) | `pass3-graph-feature-rush` | Red 2 of 2 on each here. It needs a prompt of two lines on a 360 px phone; every prompt fitted on one line in this machine's fonts. The other six scenes passed. |

Not covered by these: a formula that keeps a fixed colour in a light contrast theme. GitHub's own jobs decide that.

`honors-ccmr` failed on the head before this one (`104167400`) and passes here.

## First group: opens a screen #954 touches (61)

| Workflow | Job | Result |
| --- | --- | --- |
| student-teacher-journeys | honors-ccmr | passed |
| student-teacher-journeys | question-editor | passed |
| student-teacher-journeys | teams-family-emails | passed |
| student-teacher-journeys | student-grade-journeys | passed |
| student-teacher-journeys | submit-and-finish | passed |
| student-teacher-journeys | student-replays | passed |
| student-teacher-journeys | teacher | passed |
| student-teacher-journeys | teacher-drafts | passed |
| student-teacher-journeys | student | passed |
| student-teacher-journeys | app-urls | passed |
| student-teacher-journeys | step-algebra-operand | passed |
| student-runtime-browser-gates | response-formats | passed |
| student-runtime-browser-gates | radical-step-algebra_solves | passed |
| student-runtime-browser-gates | radical-step-algebra_versions | passed |
| student-runtime-browser-gates | radical-step-algebra_misses | passed |
| student-runtime-browser-gates | pass3-secure-screens | passed |
| student-runtime-browser-gates | student-runtime | passed |
| student-runtime-browser-gates | student-runtime-2 | passed |
| student-runtime-browser-gates | student-runtime-3 | passed |
| student-runtime-browser-gates | student-runtime-4 | passed |
| student-runtime-browser-gates | pass3-student-screens | passed |
| student-runtime-browser-gates | pass3-student-screens-2 | passed |
| student-runtime-browser-gates | radical-workshop | passed |
| student-teacher-journeys | pass3-student-journeys | passed |
| student-teacher-journeys | private-controls | passed |
| student-teacher-journeys | restored-draft-focus | passed |
| student-teacher-journeys | student-teaching | passed |
| student-teacher-journeys | every-question-renders | passed |
| student-teacher-journeys | student-representations | passed |
| student-pass3-emulator-journeys | pass3-test-cycle-rich-tools | passed |
| student-pass3-emulator-journeys | pass3-test-cycle-lifecycle | passed |
| question-family-cases-browser | journeys | passed |
| theme-certification | browser-readability | passed |
| accessibility-certification | browser-accessibility-keyboard-and-names | passed |
| accessibility-certification | browser-accessibility-contrast-and-targets | passed |
| accessibility-certification | browser-accessibility-contrast-dark | passed |
| accessibility-certification | browser-accessibility-math-tools-lab | passed |
| accessibility-certification | browser-accessibility-math-tools-lab-contrast | passed |
| accessibility-certification | browser-accessibility-math-tools-lab-contrast-dark | passed |
| accessibility-certification | browser-accessibility-new-teacher-view | passed |
| accessibility-certification | browser-large-text_1 | passed |
| accessibility-certification | browser-large-text_2 | passed |
| accessibility-certification | browser-large-text_3 | passed |
| accessibility-certification | browser-teacher-large-text_1 | passed |
| accessibility-certification | browser-teacher-large-text_2 | passed |
| accessibility-certification | browser-teacher-large-text_3 | passed |
| accessibility-certification | browser-focus-not-obscured | passed |
| accessibility-certification | browser-teacher-a11y-sweep_1 | passed |
| accessibility-certification | browser-teacher-a11y-sweep_2 | passed |
| accessibility-certification | browser-teacher-a11y-sweep_3 | passed |
| accessibility-certification | browser-keyboard-sweep_chromebook_1 | passed |
| accessibility-certification | browser-keyboard-sweep_chromebook_2 | passed |
| accessibility-certification | browser-keyboard-sweep_chromebook_3 | passed |
| accessibility-certification | browser-keyboard-sweep_phone_1 | passed |
| accessibility-certification | browser-keyboard-sweep_phone_2 | passed |
| accessibility-certification | browser-keyboard-sweep_phone_3 | passed |
| accessibility-certification | browser-accessibility-ratchet | passed |
| theme-certification | forced-colours_desktop | RED: The forced-colours walk finds each planted defect |
| theme-certification | forced-colours_phone | RED: The forced-colours walk finds each planted defect |
| theme-certification | forced-colours-lab_desktop | RED: The forced-colours walk finds each planted defect |
| theme-certification | forced-colours-lab_phone | RED: The forced-colours walk finds each planted defect |

## Second group (20)

| Workflow | Job | Result |
| --- | --- | --- |
| path-tool-browser-contract | secured-tool-browser-contract | passed |
| student-pass3-emulator-journeys | pass3-live-challenge-shell | passed |
| student-pass3-emulator-journeys | pass3-graph-feature-rush | RED: Graph Feature Rush played whole |
| student-pass3-emulator-journeys | pass3-systems-rush-screens | passed |
| student-pass3-emulator-journeys | pass3-graph-the-line | passed |
| student-teacher-journeys | accommodation-review | passed |
| student-teacher-journeys | teacher-case-review | passed |
| student-teacher-journeys | district-id | passed |
| student-teacher-journeys | radical-server-grading | passed |
| systems-substitution-browser | substitution-browser | passed |
| work-view-browser-matrix | work-view-matrix | passed |
| work-view-browser-matrix | work-view-opener-cover | passed |
| work-view-stage-4-certification | certify_chromebook | passed |
| work-view-stage-4-certification | certify_laptop | passed |
| work-view-stage-4-certification | certify_tablet-portrait | passed |
| work-view-stage-4-certification | certify_tablet-landscape | passed |
| work-view-stage-4-certification | certify_iphone-portrait | passed |
| work-view-stage-4-certification | certify_iphone-landscape | passed |
| work-view-stage-4-certification | certify_android-narrow | passed |
| work-view-stage-4-certification | certify_android-landscape | passed |

## Nightly jobs (6)

| Workflow | Job | Result |
| --- | --- | --- |
| student-teacher-journeys | teacher-nightly-warmup_reopen | passed |
| student-teacher-journeys | teacher-nightly-warmup_bad-drafts | passed |
| student-teacher-journeys | teacher-nightly-warmup_bad-board-drafts | passed |
| student-teacher-journeys | teacher-nightly-warmup_server | passed |
| student-teacher-journeys | teacher-nightly-held-recovery | passed |
| student-teacher-journeys | teacher-nightly-endurance | passed |

## On the join (tree `497e7dd4d869`)

The platform suite: 22,686 tests, 22,684 passed, 0 failed, 2 skipped. `calculatorKeyboard.mjs` and all six parts of the keyboard sweep, both new or changed on main since #954's head: passed.
