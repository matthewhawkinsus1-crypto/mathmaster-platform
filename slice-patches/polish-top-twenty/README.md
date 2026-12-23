# Polish top twenty, first set: how each patch sits beside the other lanes' patches

Five are for audit; `inspector-question` is held as a draft. Hashes, bases, trees and what ran are in `docs/handoffs/lanes/polish-top-twenty.md`.

The patches here are now cut on main `06dfdc16382a`, whose changes touch none of their files. Each pair was applied to main `5f52032a5` with `git apply --3way`, in both orders. "Record only" means the one file that conflicts is the switch ledger's record of the shared source file: keep both entries (`AGENTS.md`, "The switch ledger"). "Theirs is not on this main" means the other patch does not apply to `5f52032a5` by itself, so the pair says little until it is recut.

| Mine | Theirs | Theirs, then mine | Mine, then theirs |
| --- | --- | --- | --- |
| projector-whole-letters | live-challenge-game-design: LC-19-STEP-2-FAIR-GUESSING.patch | theirs is not on this main | theirs refused, as on main |
| projector-whole-letters | polish-fixes: PROJECTOR-EQUATION.patch | record only | record only |
| projector-whole-letters | solver-race-fixes: SOLVER-RACE-AV-LABEL.after-filing.patch | theirs is not on this main | conflicts in `solver-race-fixes.md`, `LiveChallengeArenaProjector.jsx.json`, `LiveChallengeTeacher.jsx.json`, `solverRaceCourse.mjs`, `LiveChallengeTeacher.jsx`, `solverRaceCourse.test.mjs` |
| projector-whole-letters | solver-race-fixes: SOLVER-RACE-AV-LABEL.patch | theirs is not on this main | conflicts in `solver-race-fixes.md`, `LiveChallengeArenaProjector.jsx.json`, `LiveChallengeTeacher.jsx.json`, `solverRaceCourse.mjs`, `LiveChallengeTeacher.jsx`, `solverRaceCourse.test.mjs` |
| projector-whole-letters | teacher-view-standard: polish/POLISH-22-SMALL-PODIUM/POLISH-22-SMALL-PODIUM.patch | record only | record only |
| projector-whole-letters | teacher-view-standard: polish/POLISH-COMBINED-SIX/POLISH-COMBINED-SIX.patch | record only | record only |
| tied-medal | accessibility-fixes: groups/2-STUDENT-SCREENS/03-A11Y-G-LIVE-CHALLENGE.patch | record only | record only |
| tied-medal | accessibility-fixes: groups/A11Y-GROUP-2-STUDENT-SCREENS.patch | theirs is not on this main | theirs refused, as on main |
| tied-medal | live-challenge-game-design: LC-19-STEP-1-CAREFUL-CLOCK.patch | theirs is not on this main | conflicts in `ChallengeStudentShell.jsx.json`, `vite.config.js` |
| inspector-question | polish-fixes-teacher-data: RESPONSE-HISTORY-TIMES.patch | record only | record only |
| no-skip-link-on-paper | accessibility-fixes: groups/2-STUDENT-SCREENS/05-A11Y-I-ANSWER-BOX.patch | record only | record only |
| no-skip-link-on-paper | accessibility-fixes: groups/2-STUDENT-SCREENS/07-A11Y-L-BOX-EDGES.patch | theirs is not on this main | record only |
| no-skip-link-on-paper | accessibility-fixes: groups/2-STUDENT-SCREENS/10-A11Y-T-ASSIGNMENT-HEADING.patch | theirs is not on this main | theirs refused, as on main |
| no-skip-link-on-paper | accessibility-fixes: groups/2-STUDENT-SCREENS/11-A11Y-U-WARMUP-BANNER.patch | theirs is not on this main | conflicts in `index.css.json`, `index.css` |
| no-skip-link-on-paper | accessibility-fixes: groups/3-PLAN-SUPPORTS/01-A11Y-M-LARGER-TEXT.patch | theirs is not on this main | theirs refused, as on main |
| no-skip-link-on-paper | accessibility-fixes: groups/3-PLAN-SUPPORTS/04-A11Y-Q-DECLUTTER.patch | theirs is not on this main | theirs refused, as on main |
| no-skip-link-on-paper | accessibility-fixes: groups/A11Y-GROUP-2-STUDENT-SCREENS.patch | theirs is not on this main | theirs refused, as on main |
| no-skip-link-on-paper | accessibility-fixes: groups/A11Y-GROUP-3-PLAN-SUPPORTS.patch | theirs is not on this main | theirs refused, as on main |
| no-skip-link-on-paper | teacher-view-standard: polish/POLISH-33-PAGE-WIDTH/POLISH-33-PAGE-WIDTH.patch | record only | record only |
| no-skip-link-on-paper | teacher-view-standard: polish/POLISH-COMBINED-SIX/POLISH-COMBINED-SIX.patch | record only | record only |

No other lane's patch was found in `AssignmentGradeOverrideControls.jsx` (row 320) or `GradeSectionBreakdown.jsx` (row 339).

One pair to watch: `11-A11Y-U-WARMUP-BANNER` also conflicts in `src/index.css`. It does not apply to this main by itself, so whether the clash is with mine is not known.

Beside `RESPONSE-HISTORY-TIMES`, plain `git apply` refuses `inspector-question`, because the changed lines are neighbours; `--3way` or `-C1` takes it.
