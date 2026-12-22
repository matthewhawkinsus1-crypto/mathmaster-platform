# Student goal setting (build): why each hunk has its box

Lane `claude/lane-goal-setting-build`. The design is
`docs/plans/2026-12-20-student-goal-setting-design.md` on
`claude/lane-goal-setting-design`, accepted by the owner (Q48: "Pick, plan,
look back", built switched off, one audited slice at a time).

## GOALS-0 (the integrator's territory, a proposal)

- **`studentGoals` in `DISTRICT_FEATURES`** (c): a new switch, off for every
  district including the current one. A record that does not store it reads
  it as off and stays valid (`tests/platform/districtRecord.test.mjs`, "a
  feature a record does not store reads as off…"); the current district's
  profile has it off (`tests/platform/districtProfile.test.mjs`,
  `OFF_UNTIL_THE_OWNER_TURNS_IT_ON`).
- **`studentGoals: []` in `DISTRICT_FEATURE_FUNCTIONS`** (c): the switch
  guards no function yet; S1 adds its callables.
- **The setting `studentGoalOwnWords`** (c, three hunks): default false; only
  true or false; on needs `studentGoals` on. No checked-in profile and no
  record stores it, so every one stays valid and reads it as off
  (`districtProfile.test.mjs`).
- **`districtLaterScreens.js`** (c for the copy of the switch, b for the two
  screens): `studentGoals: false` as the profile has it
  (`districtLaterScreens.test.mjs` holds the copy equal); `student.goals` and
  `teacher.goals` are off for every district and nothing imports or asks them
  yet. This file is in no first load.

## S1 (records and the student's three functions)

New functions, each named to the owner when its pull request is put to him:
`suggestMyGoals`, `setMyGoal`, `getMyGoal` (all in `functions/mathPathFunctions.js`).

- **The three callables** (b): behind `studentGoals`, off for every district,
  so each is refused before any read (`studentGoalsCallables.test.mjs`, "as
  shipped…"; `districtFeatureGate.test.mjs` for every gated callable). With
  the switch on they are still refused unless the district is known: stamping
  on, a district on the sign-in, and the class naming the same district. As
  shipped stamping is off, so even a district that turned the switch on gets
  nothing written.
- **`studentGoalStore.js` and `studentGoals.mjs`** (b): loaded only by those
  callables.
- **`DISTRICT_FEATURE_FUNCTIONS.studentGoals`** (b): the integrator's file; the
  list S1 fills.
- **`STUDENT_QUERY_COLLECTIONS` in `functions/lib/admin.js`** (c): a student's
  deletion also deletes their goals, look-backs and words. With none present,
  as today, three more queries find nothing; `recursiveDeleteQuery` adds no
  key for an empty query, so `permanentlyDeleteStudent`'s answer and writes
  are unchanged. Deletion suite: 46 of 46 with the three seeded; removing one
  from the list turns 24 red.
- **`Timestamp` in the import** (c): for the words' time-to-live date only.

Not changed, on purpose, so two existing functions answer byte for byte as
today: `COLLECTIONS_THAT_STAY` (`combineStudentAccounts` returns it) and
`PREPRODUCTION_RESET_COLLECTIONS` (`resetPreproductionTestData`'s preview
lists every one, at zero too). A merge already leaves goals with the retired
account, since it never touches them. Naming them in both lists is for the
slice that turns the switch on.

### S1 recut (the integrator's audit: TAKE WITH CHANGES)

The three hunks were re-boxed after the fixes (new keys; the same boxes). What
changed, and why "off" still changes nothing: the callables' gates only grew
(a deactivated roster row refused; setMyGoal refused while
`GOAL_WRITES_UNLOCKED` is false, which `studentGoalsMergeReset.test.mjs` holds
equal to whether merges and resets handle the goal collections); the store
now stamps with the caller's own sign-in, reads running goals by status and
past goals by the new index, and reads only what a call needs.

### S1b (merges and resets handle goal records; the integrator's rulings Q1 and Q2)

- **`resetPreproductionTestData`** (a, Q75 on the questions page; not yet answered): the three goal
  collections join `PREPRODUCTION_RESET_COLLECTIONS` unconditionally (ruling
  Q1 (a): a root-only pre-production tool, with no district to key a condition
  on). This is an existing function whose answer changes with the switch off:
  the root-only reset preview shows three more lines, each at zero. The
  integrator names it to the owner with the pull request.
- **`combineStudentAccounts`, the dry run** (b): its list of what stays names
  the goal collections only when `studentGoals` is on for the caller's
  district (ruling Q1 (b)). Off, it returns `COLLECTIONS_THAT_STAY` itself, so
  the answer is byte for byte today's.
- **`combineStudentAccounts`, the merge** (c): in its own transaction, before
  its first write, it reads the retired account's running goals and goal words
  (`goalsAtMerge`). It ends those goals as switched and deletes those words
  (ruling Q2: the goals stay with the retired account and are never re-keyed).
  With no goal records, as today, this is two empty queries and no write. The
  merge's record and answer gain `goalsAtMerge` only when it did something.
  The snapshot does not hold goals or words, so undoing a merge (`UNDO_STEPS`)
  leaves the words deleted and the goals ended.
- **`GOAL_WRITES_UNLOCKED`** (b): on. Every goal function stays behind
  `studentGoals`, which is off for every district.

### S1b: the owner's condition on Q76 (the lanes lead's ruling, 2026-12-21 19:45 UTC)

- **The combine screen's sentence** (a, Q76): `CombineAccountsDialog.jsx`, a
  lazy admin screen, draws "{retired account} has words the student typed on
  N goal(s). Combining deletes those words, and they do not come back, even if
  the combine is undone later." after the unfinished-answers warning and before
  the confirm, only when the dry run counts some. With none, as for every
  account today, nothing is drawn.
- **The dry run's count** (c): one read added to every dry run, whatever the
  switch, root administrator only (`studentGoalWords` where `studentId` equals
  the retired id, `select()`, `limit(50)`: Firestore's automatic single-field
  index, no new index, no rules change). With no word documents the answer is
  byte for byte as before.
- **The digest and the merge** (c): the count is part of the plan's digest
  only when it is above 0. The merge checks the digest with the count of words
  it would delete, so words that appear after the dry run refuse it, with
  nothing written. 50 or more refuse the plan in the dry run, which states no
  number, and refuse the merge too.

### S1c (the S1b audit's two notes)

- **The comment above `UNDO_STEPS`** (c): it says the undo steps do not undo
  the goals' handling at a merge. It is a comment only; `UNDO_STEPS`, which is
  stored in every merge record, is unchanged.
- No other product change. The emulator test of the reset is a test file only.

## E1: getGoalEvidenceReport, the teacher's goal evidence report (server only)

The owner's Q140 (the design) and Q142 (patches may be written now, off; nothing to `main` before Friday 8 January 2027).
One new server function: **`getGoalEvidenceReport`**. No screen calls it. No rules, no index, no browser file.

- **`goalEvidence.mjs`, `goalEvidenceStore.js`** (b): new files, reached only from the new function.
- **`mathPathFunctions.js`, `districtFeatureGate.mjs`** (b): the function, and its place on the `studentGoals` list. Off, it
  refuses before anything is read. Every other function in both files is untouched.
- **`studentGoalStore.js`** (c): one comment, which said nothing else reads `studentGoals`.
- **The data map's goal lines** are made exact (allowed for this slice): the starting estimate is on a goal, a goal can end
  by a combine, no function writes a weekly look-back yet, and who is shown a goal.

What it does that the plan left open:

- **An assignment the teacher has unpublished is left out**: students cannot see it. An archived one is kept.
- **An assignment on a chosen skill with no date at all** is not listed, and the answer says so (`undatedClassWork`).
- **A clear takes back the student's latest recommendation, whoever cleared it.** A student has one at a time.
- **With no first date asked for**, class work starts on the day of the first goal shown.
- **Past 500 goals the student list is left out too**, not only the totals and the skills.
- **An ended goal older than the sixty weeks the history keeps** shows its saved result and no level.
- **Past 100 student accounts in the class** (turned-off ones still in it included) it refuses before the goals are read.
- **The sign-in must say the email is verified.** `callerEmail` refuses only one that says it is not.

The assignments are read as a stream, keeping only counts. Measured on the emulator in a process of its own: 200 lessons of
87 KB in 0.9 to 1.3 seconds, memory from 110 MB to 134 MB at the most (230 MB if they are read all at once). The function has
512 MiB.

Each mutant below was made alone, and turned these tests red (`goalEvidence.test.mjs`, `goalEvidenceCallable.test.mjs`,
`districtFeatureGate.test.mjs`). Every new test is turned red by at least one.

| Mutant | Tests it turned red |
| --- | --- |
| Root let through | anyone but the class's teacher of record is refused having read the class and nothing else; an email that is missing |
| No-teacher check and empty-email check removed | an email that is missing |
| An unverified email accepted | an email that is missing |
| An email with no word on whether it is verified accepted | an email that is missing |
| Teacher check removed | anyone but the class's teacher of record is refused having read the class and nothing else; an email that is missing; and 1 more |
| The co-teacher list accepted | anyone but the class's teacher of record is refused having read the class and nothing else |
| The goals' saved email list used instead of the class's teacher | anyone but the class's teacher of record is refused having read the class and nothing else; an email that is missing; and 7 more |
| Role check removed | with its switch off; signed out and a student are refused before anything is read |
| Switch check removed | with the district's own switches; with its switch off; and 2 more |
| District check removed | the district must be known and the class's |
| Stamping check removed (this function only) | the district must be known and the class's |
| A district on neither the sign-in nor the class accepted | the district must be known and the class's |
| Class id not checked | a class not named |
| Dates not checked | a class not named |
| Moved, disabled and combined students kept | only students in the class now |
| A turned-off student kept | only students in the class now |
| A combined student kept | only students in the class now |
| A combined goal counted | the four numbers add up to the students who set a goal; a student with two goals counts once |
| The result saved | the class's teacher is answered; 100 students are shown; and 3 more |
| The estimate returned | the answer holds no estimate |
| Another teacher's recommendation listed | My Path recommendations |
| A cleared recommendation listed | My Path recommendations |
| A clear by another teacher ignored | My Path recommendations |
| Student bound removed | 100 students are shown |
| Goal bound removed | 500 goals are counted |
| Skills still shown past 500 goals | past the goals' limit; 500 goals are counted |
| Recommendation bound: part listed | My Path recommendations; 500 recommendations are listed |
| Recommendation bound removed | the class's teacher is answered; 500 recommendations are listed |
| Assignment bound removed | the class's teacher is answered |
| Assignment bound not said | 200 assignments are listed |
| An ended goal showing today's level | the four numbers add up to the students who set a goal; an ended goal shows the level of its last whole week |
| A level claimed for a week no longer kept | an ended goal shows the level of its last whole week |
| Two goals of a student counted twice | a student with two goals counts once; 500 goals are counted |
| Two goals on a skill counted twice | a student with two goals counts once |
| The typed words read | the class's teacher is answered |
| Every profile and history read | the records read are only the ones a goal needs; the class's teacher is answered |
| No early stop with no goals | with no goal in the dates nothing more is read than the class |
| Real-day check removed | the dates asked for are real days or left out; a class not named |
| Days counted in UTC | only students in the class now |
| Created said when it opened | class work |
| Work in the future listed | class work |
| Work outside the dates listed | class work |
| An unpublished assignment listed | an assignment counts by the codes that move mastery |
| Undated class work not said | an assignment counts by the codes that move mastery |
| Only declared evidence keys counted | class work; an assignment counts by the codes that move mastery; and 2 more |
| A nameless student named by id | a student with no usable name is null |
| Assignments kept whole count: every question counted | class work; an assignment counts by the codes that move mastery |
| An excluded question counted, in both numbers | a question the teacher has excluded |
| An excluded question counted in the assignment's number only | a question the teacher has excluded |
| `teacherExcluded: false` taken as excluded | a question the teacher has excluded |
| The refusal past 100 without its "turned-off ones included" | 100 students are shown |
| Taken off the switch list | as shipped (studentGoals off) the class's own teacher and root are refused before anything is r |

On the emulator (`tests/integration/goalEvidence.test.mjs`), each made alone:

| Mutant | Test it turned red |
| --- | --- |
| The result saved | a made-up class |
| Judged by the latest week, not the goal's last whole one | a made-up class |
| A moved student kept | a made-up class |
| The assignment limit not said | 200 full-size lessons |
| A write with no mark of this class: an added log record, a batch, a transaction (three mutants) | a made-up class |
| The students asked for by status, not by class | a made-up class |

"Nothing written" is held two ways: every request the report sends to Firestore is recorded, and only reads are allowed; and
every document of the suite is the same before and after. (Not the whole database: the suites run side by side on one.)
The class's students are asked for with `studentsOfClassFilter` (`functions/shared/rosterMembership.mjs`), as
`singleClassGuard.test.mjs` asks of new code; its tables are unchanged.

**For the audit, one line added to an existing test.** `gradesIndexExemptions.test.mjs` keeps an exact list of the call sites
that may use that filter, and says "a new call site is a reviewed edit to this list". E1's one query is added as a second
entry. No check is changed: an entry must be found exactly once, and the field the filter answers is still checked as a
literal is. Turned red by: the entry taken out; the query made twice; the query's text changed; the filter answering an
exempted field. **Approved by the audit (2026-12-22),** which asked for one thing more, done: the file's two self-tests ("a
second time in the listed file", "only because they are listed") looked at the first entry only; they now prove every entry,
by name. Turned red by: the count check passing over the second entry.

**The audit's change (2026-12-22):** a question the teacher has excluded (`teacherExcluded`) is in neither number of an
assignment's class work, as in the server's other question counts. A skill left with no question is not listed.

**For E3, written down now:**
- Each student row carries `studentId`, which can be a district number. **It must never reach the printed copy.**
- The page says: "Assignments you have unpublished are not listed."
- The refusal past 100 accounts says turned-off ones are included; the page shows the server's words.

## E2: the student's "My goal" panel, on My Math Path's My Progress

No server function is new or changed. The panel calls S1's three: `getMyGoal` when My Progress opens, `suggestMyGoals` when
"Set a goal" is pressed, `setMyGoal` when "Set my goal" is.

- **`vite.config.js`**: the constant `globalThis.__STUDENT_GOALS__`, read from the district profile, and one line telling the
  build that the four student goals modules run nothing when imported. (Not under `src/` or `functions/`, so no ledger row.)
- **`MyMathPathProgress.jsx`, `MyMathPathApp.jsx`** (b): the panel's place and its one prop, both inside a test of the constant.
- **`goals/goalPanelSlot.js`, `goals/MyGoalPanel.jsx`, `studentGoalModel.js`, `studentGoalService.js`** (b): new, reached only from there.

**Off, the whole browser build is byte for byte S1c's**, every file and every name. **On**, the first loads grow by 7 bytes
(sign-in), 58 (student's Home) and 79 (teacher's Home): file names in lists and one small shared helper's own file, none of
the panel. They move by tens with any edit, as names follow content (an earlier build of this slice gave -2, 37 and 22).
Within the budget, which is not raised. The panel is in My Math Path's own file, fetched when a student opens it (14 KB more there, before
compression). A file of its own was tried and cost each Home about 1.1 KB, because the bundler split what it shares.

What it does that the plan left open:

- **"Do my Corrections" is not offered.** This screen is not told whether the student's Test has any.
- **"Not now" is for the rest of the school week**, on this device, for this student, and leaves a "Set a goal" button.
- **The suggestions are asked for when "Set a goal" is pressed**, not on opening. With none, it says so plainly.
- **A set that fails asks once whether a goal was set after all** (the answer may have been lost), and never sets again by itself.
- **From Secure, one level up is Mastered**, so it is offered once. Where the student has met no harder question on the skill,
  it says Mastered also needs one. The server accepts that goal today.
- **A class whose district is not known** sees the server's sentence, "Goals are not available for your class yet.", and no button.
  A district without goals sees nothing at all, and is asked once a session.
- **`student.goals` in `districtLaterScreens.js`** says the device asks there. It asks the constant now, which a test holds
  equal. That file is the integrator's: not changed.

In a real browser (`tests/browser/studentGoalPanel.mjs`, run by hand, at 375 and 1366 pixels, light and dark): a goal set by keyboard
alone; the teacher's read-only view and the Path Simulator draw no panel and make no call; no sideways scroll, no control under
44 pixels, text at 4.5 to 1.

Each mutant alone, and the tests it turned red (`studentGoalPanel.test.mjs`, `studentGoalPanelFold.test.mjs`):

| Mutant | Tests it turned red |
| --- | --- |
| Teacher sentence removed | before any goal; "Not now" puts the offer away and leaves a way back, which says the te |
| Lock removed on step 1 | three steps, choices only |
| Lock removed on the last step | three steps, choices only |
| Day removed on the last step | three steps, choices only |
| Date a day off | the day a new goal can be set is said in Central time, whatever the de; three steps, choices only |
| Last day a day off | the day a new goal can be set is said in Central time, whatever the de; three steps, choices only |
| The device's own zone | the day a new goal can be set is said in Central time, whatever the de; three steps, choices only; and 1 more |
| End counted 21 days flat | the day a new goal can be set is said in Central time, whatever the de; three steps, choices only |
| Teacher preview handed the panel | the host hands the panel its student only as the signed-in student |
| Simulator handed the panel | the host hands the panel its student only as the signed-in student |
| Host outside the fold | the host hands the panel its student only as the signed-in student |
| Drawn outside the fold | built with goals off, My Progress is exactly what it is without the pa; everything that reaches the panel is inside the fold |
| Side-effect line removed | built with goals off, My Progress is exactly what it is without the pa |
| Panel used outside the fold in a constant | built with goals off, My Progress is exactly what it is without the pa; everything that reaches the panel is inside the fold |
| A goal prop named beside the others | built with goals off, My Progress is exactly what it is without the pa |
| Constant typed on | one true/false |
| Constant typed off | one true/false |
| Typed box with the setting off | three steps, choices only |
| Typed words sent with the setting off | typed words |
| Mastered offered where it cannot be reached | Mastered is offered only where it can be reached, and once |
| Mastered offered twice | Mastered is offered only where it can be reached, and once |
| Set not guarded against a second press | Set pressed twice before the screen answers makes one goal |
| A lost answer not checked | a set that is refused says the server's words, keeps the choices, and ; a set whose answer was lost shows the goal that was set, and does not  |
| A failed load retried by itself | a district without goals |
| A failed set set again | a set that is refused says the server's words, keeps the choices, and ; a set whose answer was lost shows the goal that was set, and does not  |
| A refusal offers Try again | a district without goals |
| No-goals district says something | a district without goals |
| No-goals answer not remembered | the service calls the three student functions, naming no student |
| No-goals answer remembered for everyone | the service calls the three student functions, naming no student |
| A failure remembered as no goals | the service calls the three student functions, naming no student |
| Not now kept for the device | "Not now" is kept for the week and for one student |
| Not now shared by all students | "Not now" is kept for the week and for one student |
| Not now kept for ever | "Not now" is kept for the week and for one student; before any goal; and 7 more |
| Corrections offered | every choice offered is one the server accepts, and "do my Corrections |
| Not now leaves no way back | "Not now" puts the offer away and leaves a way back, which says the te |
| Suggestions asked for on opening | before any goal; three steps, choices only; and 5 more |
| Past goals hidden | a running goal shows its level now, the week and practice |
| Switched has no words | this week's tries are said as facts |
| Practice starts another skill | a running goal shows its level now, the week and practice |
| A goal offered beside a running one | three steps, choices only |
| No skill: silence | no skill to suggest, or suggestions that did not come |
| Week invented for a new goal | this week's tries are said as facts |
