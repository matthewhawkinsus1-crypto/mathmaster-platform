# Classroom faults (lane: classroom faults)

Plan: `docs/plans/2026-12-18-five-classroom-faults.md`. The owner accepted the plan's suggestions on 2026-12-18.

## CF1: typing x twice stays xx, + then - stays +-

Seven hunks, all box **a (owner-approved visible change)**, in `src/MathInput.jsx`, `src/components/CalculatorPanel.jsx`, `src/components/assessment/SecureMathAnswerField.jsx` and the new `src/platform/math/mathInlineShortcuts.js`.

MathLive 0.110 turns `xx` into × and `+-` into ± as the second character lands, and one Backspace then removes the symbol and both typed characters. Every math field a student types in now drops those two pairs from MathLive's own shortcut table (`dropTypingTraps`); the secure field rebuilds its table without them (`withoutTypingTraps`) before adding its "and" and "or". Every other default stays: `*` → `\cdot` and `pi` → π still turn into the symbol. `<=`, `>=` and `!=` are defaults too but have never fired in MathInput (typing `=` runs a command, and MathLive drops its shortcut buffer on any command), so they stay as typed, as on main; every grader reads them as ≤, ≥, ≠.

It acts with every switch off: it is the visible change the owner asked for, and it is browser only. A student who wants × or ± uses the keypad key. Nothing joins the first load: the helper is a few lines imported by the components that already load MathLive.

Tests: `tests/browser/mathEntryContract.mjs`, its "TYPING SHORTCUTS" answer cases and the two calculator typing cases (red on main: `2xx` held `2\times`, `x+-3` held `x\pm3`, a Backspace after either left `2` and `x`; green with the change; the calculator cases go red alone when its call is removed), and `tests/platform/mathInlineShortcuts.test.mjs` for the table and the wiring (each component's call removed alone turns it red).

## CF2: each start writes down how far it got, on this device only

Eighteen hunks, all box **a (owner-approved visible change)**, in `src/main.jsx`, `src/auth/AuthProvider.jsx`, `src/App.jsx`, `src/platform/runtime/clientDiagnostics.js` and the new `src/platform/runtime/startupStages.js`.

Fault 3: a Chromebook powered off mid-session sometimes will not start MathMaster again until Chrome's site data is cleared, and nothing records which wait never answered. Each stage a start passes (the page, Firebase Auth's answer, the token's claims, a teacher's role, the session, the workspace and each of its reads, or the failure with its error code) is written at once to this browser's localStorage `mm:startup-stages`: one line for this start, and `mm:startup-stages-before` keeps the start before it, so a start that stuck is still there when the next one runs. Nothing is sent anywhere: no server function, no crash reporter (it does not go through `recordClientDiagnostic`, which counts on the server), no Firestore. The visible part is "Copy details for your teacher", whose text now ends with both starts; DevTools shows the two keys.

What a line holds: the start's time to the second and each stage word with milliseconds since the page began. A detail is kept only when it is lowercase letters, - and / (a role, an error code); anything else is "other", so no id, email or name can be stored. Every write is in a try/catch: a storage that will not answer costs the start nothing.

It acts with every switch off: it is the measurement the owner asked for before any start-up deadline is set. First load, gzip, against its base (main 3873c6ac with #821 and #822 merged, tree 4807bc9d): signIn +50 bytes, studentHome +95, teacherHome +90; the owner accepted up to 0.1 KB (2026-12-18). Only the recorder is on the first load, and the stage words are short; the first cut, with a last-5 list and a console reader, was about +0.5 KB.

Tests: `tests/platform/startupStages.test.mjs` (order and timing, the start before kept so a stuck start is readable by the next, detail words, every stage a literal word at its call site, a line that stops growing and a throwing storage, no network, each mark after the wait it names, the copied details).

## CF3: a week's Classroom topic is "Week of Nov 16 – 20"

Fifteen hunks, all box **a (owner-approved visible change)**, in `src/platform/classroom/classroomTopicNaming.js`, `src/app/teacher/teacherKit.js`, `src/app/teacher/controls/classroomPublishingControls.js`, `functions/lib/classroom.js` and the new `functions/shared/classroomWeekTopic.mjs` and `src/app/teacher/classroomTopicNamingKit.js`.

Fault 5. Only a teacher who chose "By week" or "By week and module" in Classroom Manager (his own setting, `teacherPreferences/{uid}.classroomTopicStyle`, as before; the default stays "By module") sees a change:

- The name is the school week, Monday to Friday: `Week of Nov 16 – 20`, an en dash with a space each side, no year, the month on both ends when the week crosses one (`Week of Nov 30 – Dec 4`, `Week of Dec 28 – Jan 1`). A Saturday or Sunday belongs to the week just ended, as before.
- The week is still the one students first see the post: its release, else the publish moment. The due date never decides it.
- The day is read in the district's time zone (`districtSetting('timeZone')`, America/Chicago from the district profile), not the device's.
- `ensureTopic` (server) takes the topic with the exact name first, as before; only when none has it and the name is a week name does it take the same week under its other spelling (`Week of Nov 16`, with or without the same " • Module …" tail). So a course that already has last week's or this week's old-name topic gets no second topic for that week. Every other name (module topics, hand-typed names) matches exactly as before.
- Old "Module …" topics and the posts in them, and posts already in Classroom, are not touched: nothing renames, moves or deletes a topic or a post.

No switch: the owner approved the visible change, and it reaches only teachers who chose a week style. The server change only widens a match for week names; for any other name the code path gives the same topic as before (tested with a fake Classroom client).

Tests: `tests/platform/classroomTopicNaming.test.mjs` (every label case, now with the end day; a device in UTC+14 still gets the district's week) and `tests/platform/classroomWeekTopic.test.mjs` (the shared name and key, exact-first matching, and `ensureTopic` creating only what is missing). Removing the old-name match from `ensureTopic`, or reading the device's zone, turns one red each.

First load: an automatic post now loads the topic resolver and the teacher's saved style when it is made (`teacherKit.js` `loadClassroomTopicNaming`, the new `src/app/teacher/classroomTopicNamingKit.js`), instead of the teacher kit re-exporting them, so the week-name code is not on teacher Home's first load. Teacher Home is about 1.2 KB smaller than with CF2 alone (the topic-style chunk left it); signIn and studentHome are unchanged apart from chunk names. The two wiring contracts that read the old re-exports (`classroomTopicNaming.test.mjs` "App.jsx: automatic publishing …", `teacherTopicStyle.test.mjs` "an automatic publish names the topic …") now pin the loader, the module it loads and the call order just as exactly; the old static re-export, or the old destructure, turns two red.

## CF4: the grader can read 𝑥, ｘ, ℎ, ÷, ′ and smart quotes as the plain characters

Two hunks, both box **b (behind a switch that is off)**, in `functions/shared/answerEquivalence.mjs`: the fold itself with its switch, and the one call in `normalizeStructuralMathLive`, right after `asEditorSpelling`.

Fault 4a, the narrow fold audit three confirmed (not a whole-string NFKC, which would read 5² as 52 and a₁ as a1):

- U+1D400–1D7FF, each character on its own, to its plain letter or digit (𝑥 → x, 𝟐 → 2), and ℎ U+210E → h;
- U+FF01–FF5E to the ASCII character 0xFEE0 below it (ｘ → x, ＋ → +, ＾ → ^, ／ → /);
- ÷ and `\div` → `/`; ′ U+2032, ‘ ’ → `'`; “ ” → `"`; `\mathit{}`, `\mathsf{}`, `\mathcal{}` unwrapped;
- superscripts and subscripts other than the digits `asEditorSpelling` reads, ±, and ½: left as they are.

`FOLD_LOOK_ALIKE_CHARACTERS` is **false as shipped**. The module is the grader for the browser's instant check, the Path Simulator and every server grader (secure tests included), so the switch reads every typed answer on the platform. It should go on in one release of hosting and functions together, or a student could be told "right" on the device and "wrong" on the server. Off, the build drops the fold (`const` false), and every grader reads exactly what it read before; the test pins today's verdicts with it off.

Tests: `tests/platform/lookAlikeFold.test.mjs`, the plan's 21 rows and audit three's pairs, asked of the secure close, the Path grader, the assignment matcher, the device and the server, with the switch off (today) and on (a load hook in `tests/platform/helpers/lookAlikeFoldVerdicts.mjs` turns on that one line and nothing else); the fold character by character; and the sweep. The sweep reads every key field (`answer`, `answers`, `correct`, `correctAnswer`, `acceptedAnswers`, `acceptableAnswers`, `expected`, `answerKeys`, `key`) of every tracked JSON file (51,589 keys in 547 files). It grades each key the fold changes as its own answer, and each option of a choice whose key or options the fold changes against its key, off and on: 153 cases in 31 files, none changes verdict. Dropping the ℎ fold, or folding the whole string with NFKC, turns the table red.

## CF5: the fold's two known limits, closed (switch still off)

Hunks in `functions/shared/answerEquivalence.mjs`, all box **b (behind an off switch)**: they change only `foldLookAlikeCharacters`, which runs only with `FOLD_LOOK_ALIKE_CHARACTERS` on, and it ships off.

- Nested braces: `\mathit{…}`, `\mathsf{…}` and `\mathcal{…}` are unwrapped up to the brace that balances their own opening one, so `\mathit{x^{2}}` reads as `x^{2}` and `\mathsf{\frac{1}{2}}` as `\frac{1}{2}`; `\{` and `\}` count as characters, not braces. A group whose closing brace is missing is left as typed, so it grades as it does today (wrong against `x^2`): unwrapping it would have to guess where it ends. The unwrap only removes the font command and its own two braces, as the flat case already did, so it cannot make a wrong answer right that the plain spelling would not.
- The order: the fold stays after `asEditorSpelling`. The two read disjoint characters and neither writes one the other reads, so the order changes no verdict; `lookAlikeFold.test.mjs` grades every row, a grid of each look-alike beside each character `asEditorSpelling` reads, and every authored key and option the fold touches with the fold first and second (the helper's `--fold-first` swaps the call in a load hook), and requires the same verdicts. A fold that also read ² turns it red.

Sweep with the switch on (this tree: 590 files, 51,730 key strings, 153 cases the fold changes, 151 choice options and 2 typed keys): none changes verdict, in either order.

Audit two's two tests, added in the re-cut on main 6371bbbf (after CF4 merged; the four CF5 hunks are boxed on their own, CF4's entries are as merged):

- `\mathrm` and `\text` are kept as written. Only `\mathit`, `\mathsf` and `\mathcal` are another face of the same letters; an upright or text group can carry words or units. A listed group inside one is still unwrapped.
- The 64-group limit is named and fails safe: the walk visits at most 64 groups, and a group past the 64th stays as typed. No graded answer reaches it. An answer over 240 characters (`MAX_TYPED_ANSWER_LENGTH`) is refused before it is read, and at most 26 of the shortest group, `\mathit{}`, fit in 240. The test checks this through every grader.

## ITA: secure Test item analysis, behind `recommendations` (off)

**The switch on is a patch of its own** (box a; Q919): on for the current district, in `functions/shared/districtProfileData.mjs` and the site's copy in `districtLaterScreens.js`. What follows is how it was built, off.

Seventeen hunks: thirteen box **b (behind a switch that is off, or loaded by nothing)** and four box **c (no behaviour change)**, in `functions/shared/districtFeatures.mjs`, `functions/shared/districtFeatureGate.mjs`, the new `functions/shared/testItemAnalysis.mjs`, `functions/testCycleFunctions.js`, `src/components/teacher/TestCycleControls.jsx`, the new `src/components/teacher/TestItemAnalysis.jsx` and `src/platform/district/districtLaterScreens.js`.

The approved page (`docs/plans/2026-12-17-recommendations-from-student-data.md`, on the spine): 8.1 item 7 and the section 10 first slice, "just the facts by item and by TEKS". The new switch `DISTRICT_FEATURES.recommendations` is set by no district profile, so it is off for every district.

- `getTestItemAnalysis` is the only new server function. Off, it refuses every caller with failed-precondition after the sign-in check and before any read. On, it reads, and writes nothing: the assignment (another district's is not found), the caller's own classes (teacher of record; with the district switch on, of the caller's district only) in this Test's audience, and this Test's sessions in those classes. A classId must be one of them. It counts only a session that is finished and released, of the stage asked (test or retest). A share correct is shown only from eight students; by TEKS, from eight distinct students. A blank is unanswered and an answer not yet marked is ungraded: neither counts as wrong. The answer holds no student id, name, typed answer or bank question id. The root administrator is refused in this slice (the lead's ruling).
- `listTeacherTestCycleRecords` gains `itemAnalysis: true` only with the switch on for the caller's district, and never for the root administrator. Off, its answer is exactly as before.
- The screen is its own chunk, lazy-imported by TestCycleControls (itself lazy) and drawn only when the listing says so. Its call lives in the screen, not in `services/testCycleService.js` (which is on the teacher's first load), and it imports nothing TestCycleControls shares, so no shared chunk splits into a first-load preload list. First load, gzip, against main 94ba51c2 with chunk hashes replaced: signIn, studentHome and teacherHome byte for byte the same apart from the build time stamp.
- The most common wrong answer is not in this slice: the page names only "the most common mistake per TEKS where tagged" (section 1.3), which needs misconception tags no Test stores yet, and the slice is "just the facts" (section 10).

Tests: `tests/platform/testItemAnalysis.test.mjs` (what is counted, the minimums, blanks and ungraded, no student named), `tests/platform/testItemAnalysisCallable.test.mjs` (the deployed backend on a database that answers reads and refuses writes: off refused before any read; own classes only; another teacher's class, one outside the Test and a stranger refused before any session is read; root and a student refused; another district's Test, class and session never counted; nothing written) and `tests/platform/testItemAnalysisScreen.test.mjs` (offered only with the flag and a released stage, in no first-load file, rendered counts). Each guard removed on its own turns one red: 20 server and 4 screen mutations. `districtFeatureGate.test.mjs` now also proves, for a switch the district leaves off, that its callables are refused with the district's own switches. The checks that a callable gets past its switch run with that one switch on.

ITA follow-up (lead's rulings on audit two's notes, 2026-12-19):

- The minimum of 8 means "too few to read", not privacy: the teacher already sees each of their own students' results, so under it the counts stay and only the share is withheld.
- No count is cut short. Sessions are read a class at a time in pages of 500, and the bound is 2,000 sessions of this Test per class. A class past it is named "too many to count" and none of its sessions is counted. The read stops one page past the bound. Before, a 1,000 cap per query of 30 classes could cut counts short without a word. `testItemAnalysisCallable.test.mjs` ("sessions are read a class at a time, in pages …") goes red if a class is read one page only, ignores the cursor, reads past the bound, or is counted past it.

## #841: grader fuzz, padding changed whether "\frac72+\" was finished

One hunk, box **d (a fix)**, in `functions/shared/typedEntryGuard.mjs`.

The nightly (run 50498415827, seed 2026-12-19) found that the device box called `\frac72+\` finished, then wrong against -4, but refused it as unfinished with spaces round it. The finding is old: it reproduces on live 33782fbd. The cause was in the guard's marks. `\ ` (a backslash and a space) is editor bookkeeping and was dropped, so a padded entry ended at the `+`. A backslash at the very end was read as "something there". A backslash with nothing after it, at the end or before trailing space, is now dropped the same way. The entry is unfinished either way and refused either way, and no grader marks it right. Every grader's refusal (`refusesTypedEntry`) and the device box read this one guard.

Tests: `tests/platform/typedEntryGuard.test.mjs` "#841". It covers the case and its siblings, and checks every unfinished entry with four paddings for the same answer. It is red without the fix. The fuzz replay now finds nothing. Seed 2026-12-19 with 30,000 cases per target, against 51c80e80: 1 finding before, 0 after, and the 53 reported differences are identical. `audit:answer-acceptance` passes.

The other direction, found by the lead's audit: an entry that is only a product sign with a backslash after it (`×\`, `*\`, `·\`, `\cdot\`, `\times\`) was refused as unfinished and is now read as a bare sign is today: graded, and wrong. The padded form (` \cdot\ `) was already read that way, so the two now agree. No answer that is accepted today is refused, and none that is wrong today becomes right.
