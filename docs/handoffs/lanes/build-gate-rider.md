# Build: Gate Rider

Branch `claude/lane-build-gate-rider`, cut from main `3c11bfcefb1f3108f362378d71496c258b475c64` (tree `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b`). Newest first. Nothing here is merged or deployed, and nothing is written to production data.

## Step 1: the plan (22 December 2026, before any product file)

**What it is.** The student slides three root pegs along the ground and sets a stretch, and a cubic track reshapes at once, until it passes every gate: "(x + 2) is a factor" puts the track on the ground at −2, and "dividing by (x − 1) leaves 6" puts it through (1, 6). Then they send a cart down it, and the cart stops at the first gate it misses. (Remainder and Factor Theorems. The design gives TEKS A2.7C and A2.7D; the codes are not confirmed.)

**Where it plugs in.** A new registry tool, `gateRider`, in its own file loaded only when such a question opens, the way Plane Space does it. The design suggested a mode of the Polynomial Workshop. A tool of its own leaves today's workshop untouched and folds out of the build whole. A teacher's question carries a `gateRider` block, read only with the switch on. No lesson is changed in this piece.

**How the server marks it.** The browser sends four whole numbers: three roots (−6 to 6) and the stretch in halves (−4 to 4, never 0). The server reads the gates from its own copy of the question and works out the track's height at each gate in whole numbers, one part per gate. Any track that clears every gate is right. No answer is stored anywhere, and Pre-Flight refuses a question no track can solve. A track the student has not touched is blank and spends no try.

**One thing the rule meets.** In an ordinary lesson, `src/QuestionEngine.jsx` runs a tool's grader on the device for instant feedback, and the server then marks the same work again and records its own result. Every registry tool works this way, Plane Space included. See question 1 to the lanes lead.

### New files (no go-ahead needed, except the two marked)

- `functions/shared/gateRiderSwitch.mjs`: `GATE_RIDER = false`. Its own file, so it does not collide with Plane Space's edit of `learningDesignSwitches.mjs`.
- `functions/shared/toolMath/gateRider/gateRiderMath.mjs`, `gateRiderView.mjs`
- `functions/shared/serverGrading/declarations/gateRider.mjs` and `functions/shared/serverGrading/tools/gateRider.mjs` (**integrator: grading code**, new files)
- `src/tools/gateRider/`: `GateRider.jsx`, `GateRiderPicture.jsx`, `gateRiderScene.js`, `gateRider.css`, `gateRiderSound.js`, `gateRiderPersistence.js`, `gateRiderToolLoader.js`
- `src/platform/preflight/gateRiderPreflight.js`
- Tests: `tests/tools/gateRider{Math,Scene,SharedGrading,Blank}.test.mjs`; `tests/platform/gateRider{Switch,Registration,TeacherSide}.test.mjs`; `tests/integration/gateRiderServerGrading.test.mjs`; `tests/browser/gateRider*`
- Switch-ledger records and a note (not under `on-main/`)

### Existing files to touch (one switched line or block each)

**Integrator's territory, needs a written go-ahead by file:**

1. `functions/shared/serverGrading/gradingManifest.mjs`: register the declaration
2. `functions/shared/serverGrading/toolGraders.mjs`: register the grader
3. `functions/shared/submissionIngestion.mjs`: hold a Gate Rider answer for the teacher while the switch is off
4. `.github/workflows/student-runtime-browser-gates.yml` and `scripts/lib/ciAreas.mjs`: run the browser check in CI (a second, separate patch)

**Not on the territory list, named so you can say otherwise:**

5. `vite.config.js`
6. `src/tools/`: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`
7. `src/platform/mobile/mobileToolProfiles.js`
8. `src/dev/MathToolsLab.jsx`
9. `functions/shared/questionValue.mjs`
10. `functions/shared/responseInspectorView.mjs`: View Student Work shows the track that was built
11. `src/platform/contract/authoringIntentV5Core.js`
12. `src/platform/preflight/assignmentV5PreflightModel.js`
13. `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: its rows
14. Possibly `tests/platform/forcedColorsStylesheet.test.mjs`: one line in its list of drawings

Plane Space's patches edit 1 to 3 and 5 to 13 too. Whichever lands second may need a re-cut; I will try both orders and report it.

### Tests

- The arithmetic against a second, separate method; every gate kind; hostile and unreachable numbers refused; blank; every level solvable and not already solved at the start.
- The real grader and the real `ingestStudentSubmissions` on the emulator: right, a second different right one, wrong, a forged verdict ignored, held while off.
- The off build byte for byte main's; first-load bytes by content.
- In a browser at 1366 by 768 inside the lesson's bars: solved by keyboard alone and by mouse alone, everything on screen without scrolling, light, dark and forced colours, reduced motion, what a screen reader is given, sound silent until turned on.
- Each new test shown red with the change removed.

### Choices taken from the owner's answers and the design's own notes

- No timer anywhere. Sound off by default. The ride can be skipped, and does not play under reduced motion.
- The live height at each gate stays in practice, so the tool is kept out of Exit Tickets, Quizzes and Tests by Pre-Flight, the rule the owner gave Plane Space (Q226).
- The prototype's three levels each have exactly one right polynomial (counted over every track the controls reach). At least one level here will have many: "(x − 2) is a factor, and dividing by x leaves 4" has 14.

### Questions to the lanes lead

1. **Is instant feedback from the shared grader on the device acceptable, with the server's own marking the one recorded?** I recommend yes: it is how every tool works, it works offline, and no answer is sent because none exists. The strict reading (nothing shown until the server answers) needs a change to `QuestionEngine.jsx` and the grading path, and is a different piece of work. I am building the parts both readings share.
2. **The go-ahead for files 1 to 4, and the two new grading files.** Until it comes they exist only in scratch.
3. **Q211 names Grab the Graph and Turn the Planes as the two to build now.** I am taking your brief as the word to build Gate Rider, switch off. Please confirm it is on the owner's record.

## Verdicts and rulings received

None yet.

## Questions for the owner

None yet.

## Polish notes

None yet.
