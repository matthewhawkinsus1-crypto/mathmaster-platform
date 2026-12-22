# Build: The Balance That Breaks

Branch `claude/lane-build-balance`, cut from main `3c11bfcefb1f3108f362378d71496c258b475c64`. Newest first. Nothing here is merged or deployed, and nothing is written to production data.

## Step 1: the plan (22 December 2026, before any product file)

**What it is.** The student solves a linear equation on a scale: they pick an operation and an amount and put it on one pan, the beam starts to tip, and the same thing on the other pan levels it. Anything else and the scale breaks, the weights spill, and that step is taken back; negative amounts are balloons that pull up. (Design: concept 3. It names TEKS A1.5A, with 6.10A, 7.11A and 8.8C; the codes are not confirmed.)

**Where it plugs in.** A new registry tool, `balanceScale`, in its own file, loaded only when such a question opens, as Plane Space is. Today's step solver is not touched. A teacher's question carries a `balanceScale` block, read only with the switch on. No lesson is changed in this piece.

**How the server marks it.** The browser sends the list of both-sides moves, such as "subtract 5". The server replays them on its own copy of the equation in whole numbers, refuses a move that is not legal, and marks one thing: x alone on one pan and a number on the other. Any route is right. No answer is stored or sent, and the beam never uses the value of x: it is level when both pans were treated alike. An answer with no moves is blank and spends no try. The times the scale broke travel with the work for the teacher to read. They earn and cost nothing.

**Whole numbers only.** Dividing 3x + 5 = 20 by 3 first is legal algebra, but the pans hold whole weights. The tool says so in those words and does not count it as a break.

### New files

- `functions/shared/balanceScaleSwitch.mjs`: `BALANCE_THAT_BREAKS = false`, its own file
- `functions/shared/toolMath/balanceScale/balanceScaleMath.mjs`, `balanceScaleView.mjs`
- `functions/shared/serverGrading/declarations/balanceScale.mjs` and `functions/shared/serverGrading/tools/balanceScale.mjs` (**integrator: grading code**, new files)
- `src/tools/balanceScale/`: `BalanceScale.jsx`, `BalanceScalePicture.jsx`, `balanceScaleScene.js`, `balanceScale.css`, `balanceScaleSound.js`, `balanceScalePersistence.js`, `balanceScaleToolLoader.js`
- `src/platform/preflight/balanceScalePreflight.js`
- Tests, a switch-ledger note and records (not under `on-main/`)

### Existing files to touch (one switched line or block each)

**Integrator's territory, needs a written go-ahead by file:**

1. `functions/shared/serverGrading/gradingManifest.mjs`
2. `functions/shared/serverGrading/toolGraders.mjs`
3. `functions/shared/submissionIngestion.mjs`: hold a Balance answer for the teacher while the switch is off
4. `.github/workflows/student-runtime-browser-gates.yml` and `scripts/lib/ciAreas.mjs`: the browser check in CI, as a separate last patch

**Not on the territory list:**

5. `vite.config.js`
6. `src/tools/`: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`
7. `src/platform/mobile/mobileToolProfiles.js`
8. `src/dev/MathToolsLab.jsx`
9. `functions/shared/questionValue.mjs`
10. `functions/shared/responseInspectorView.mjs`: View Student Work lists each move and the equation it made
11. `src/platform/contract/authoringIntentV5Core.js`
12. `src/platform/preflight/assignmentV5PreflightModel.js`
13. `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`
14. Possibly `tests/platform/forcedColorsStylesheet.test.mjs`: one line in its list of drawings
15. For the timer only, as its own patch: `src/QuestionEngine.jsx` and `src/tools/shared/ToolRuntimeContext.jsx`. A tool is not told today whether a student has extra time, so something must tell it.

**Files 1 to 14 are also on Gate Rider's list**, and Plane Space edits most of them. A registry tool cannot be added without them. No new file is shared.

### The timer

The first patches have no timer at all. The timer patch adds it only where the teacher asked for it on that question, only in Classwork, and never for a student with extra time or where verdicts are withheld. If the tool cannot tell, there is no timer. The student can switch it off at any time. Running out breaks the scale and takes the step back; it never costs a try.

### Tests

- The arithmetic against a second, separate method. Moves that are not legal, hostile input and numbers out of range are refused. Blank. Different right routes.
- The real grader, and the real `ingestStudentSubmissions` on the emulator: right, a second right route, wrong, a forged verdict ignored, a made-up equation ignored, held while off.
- The off build byte for byte main's; first-load bytes by content.
- In Chromium at 1366 by 768 inside the lesson's bars: solved by keyboard alone and by mouse alone, everything on screen without scrolling, light, dark and forced colours, reduced motion, what a screen reader is given, silent until sound is turned on.
- Each new test shown red with the change removed.

### Questions to the lanes lead

1. **Does "the device never marks" allow today's instant feedback?** In an ordinary lesson `src/QuestionEngine.jsx` runs the shared grader on the device, and the server then marks the same work again and records its own result. Every registry tool works this way. Gate Rider asked the same (its question 1). I recommend one ruling for both tools, and yes: no answer is sent, because none exists. The strict reading needs a change to `QuestionEngine.jsx` and the grading path. I am building the parts both readings share.
2. **The go-ahead for files 1 to 4 and the two new grading files.** Until it comes, the grading files exist only in scratch.
3. **The files shared with Gate Rider (1 to 14).** I will not touch them until you say so. I recommend that both tools are cut on main, each adding its own separate lines, and that whichever lands second is re-cut.
4. **`src/QuestionEngine.jsx` and `ToolRuntimeContext.jsx` for the timer.** May I touch them in the timer patch? If not, the tool ships with no timer.

## Verdicts and rulings received

None yet.

## Questions for the owner

1. **Should The Balance be kept out of Exit Tickets, Quizzes and Tests for now?** When the scale breaks it tells the student that the step was wrong, which a graded check with one try should not do. I recommend keeping it out, as you decided for Plane Space (Q226). Your ruling that the timer is off in tests still holds either way.

## Polish notes

None yet.
