# GRADES-6-8-FIRST-BATCH: the boxes

- **Under `functions/seeds/pathQuestionBank/`: box (a).** Q29, the owner's yes of 20 December 2026 to the first batch of grade 6 to 8 questions. 8 questions are rewritten and 17 are new. No change to marking and no switch. Deploying it shows a student nothing: questions are read from the stored bank, which changes only when a course Path release is published. `tests/platform/gradesSixToEightFirstBatch.test.mjs` works out every answer again and gives it to the real server grader.
- **`src/tools/graphing2/Graphing2.jsx` and `functions/shared/pathGraphingGrading.mjs`: box (a).** The seven graph questions tell a story and ask for the line, so finding the slope is the question. They carry `storyHints`: the server passes it on, and the tool's hints and directions then speak of the story and never state the slope or the equation. No other question has the field, so every other question keeps the words it had.
- **`src/platform/path/pathReleaseManifest.generated.js`: box (c).** The Path release identity and build time, written by `npm run release:path:build` because the bank changed. Only the administrator's release panel reads it. `tests/platform/pathReleaseV2Artifact.test.mjs` holds it to the seeds.

# GRADES-6-8-DATA-DISPLAYS: the boxes

- **All of it: box (b), behind `PATH_DATA_DISPLAYS`, which is false.** `functions/lib/mathPath.js` refuses a question that carries a display while it is off, and serves every other question as before. In the browser the switch is written in at build time (`vite.config.js`), so the drawing file is not built at all. `tests/platform/pathDataDisplays.test.mjs` checks both sides. The 21 questions wait in `drafts/data-displays/`.

# GRADES-6-8-PLACE-A-POINT: the boxes

- **All of it: box (b), behind `PLACE_A_POINT`, which is false.** The mode is not declared, has no contract and no grader while it is off, so a question that asks for it is refused; the interval modes are graded as before. In the browser the switch is written in at build time (`vite.config.js`), so the new screen is not built at all. `tests/platform/placePointSwitchedOff.test.mjs` and `placePointOnTheLine.test.mjs` check both sides. The six questions wait in `drafts/place-a-point/`.

# GRADES-6-8-PICTURES: the boxes

- **All of it: box (b), behind `PATH_DATA_DISPLAYS`, which is false.** Five more kinds of picture travel as `stimulus.display`, so the refusal, the clean copy for the browser and the build switch are the ones the data displays have. What the older drawings shared (colors, a label, the number line) moved to `displayParts.jsx`, unchanged for them. `tests/platform/pathPictures.test.mjs` checks both sides. The 24 questions wait in `drafts/pictures/`; the 18 of the patch before it wait in `drafts/drawn-pictures/` and change no code.
