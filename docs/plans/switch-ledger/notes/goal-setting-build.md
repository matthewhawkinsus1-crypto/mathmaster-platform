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

### S1-GOAL-NEEDS-EVIDENCE (the audit's finding on S1's rule, 2026-12-22)

**The fault.** "A skill I keep missing" could be a skill at Not Enough Evidence. One level up from there is Needs Attention, so a
student who went on answering wrong could be told they reached their goal, and the teacher's report would have counted it. Nobody
could see it: no district has goals on.

**The fix,** all in `functions/shared/studentGoals.mjs` (b): such a skill is not offered; `setMyGoal` refuses it ("Answer a few
more questions on that skill first, or choose another."); and the verdict no longer calls such a goal reached or moved up.

**One way it happens:** two misses on MODIFIED questions. Modified work carries no weight, so the skill has recent misses and
no level. The emulator test does exactly that, through the real scoring and the real functions.

**Can a goal set that way exist?** No: S1's functions have refused everyone, as the switch is off for every district. If one
did, its verdict is Not yet, unless it aimed for Mastered and got there. E1 works its results out with the same verdict, so it
would count it as "not yet", and needs no change of its own.

**Every start, aim and end** (N not yet, U moved up, R reached; ends in order: Not Enough Evidence, Needs Attention, Developing,
Secure, Mastered). The first and last rows cannot be set.

| Started at | One level up | Mastered |
| --- | --- | --- |
| Not Enough Evidence (before the fix) | N N N N N (N R R R R) | N N N N R (N U U U R) |
| Needs Attention | N N R R R | N N U U R |
| Developing | N N N R R | N N N U R |
| Secure | N N N N R | N N N N R |
| Mastered | N N N N N | N N N N R |

**Can a level be reached by doing worse?** Every sequence of up to five answers was put through the real scorer (weights 0.7, 1 and
1.4; DOK 2 and 3; right and wrong: 271,452 answers). A wrong answer never raised Needs Attention or Developing. It raised:

- **Not Enough Evidence to Needs Attention, and to Developing** (one right, then one wrong): why no goal may start there.
- **Secure to Mastered.** This is the platform's mastery rule, not the goals': the rule asks for a fourth question and a DOK-3
  question *on record*, right or wrong. Two cases, each ending at an estimate of 86 and Mastered: six right at DOK 2, then one wrong at
  DOK 3; and right at DOK 3, right, right on a Test, then a wrong Live Challenge answer as the fourth question. (A Live Challenge answer is
  stored with `dok: null`, so it can be the fourth question but never the DOK-3 one.) The estimate must still be 85 or more.
  **Reported, not changed:** that rule is on every mastery screen.

`studentGoalsNeedEvidence.test.mjs` holds the table and a search of up to four answers, so a change to either rule turns it red.

| Mutant | Tests it turned red |
| --- | --- |
| Offered as "a skill I keep missing" | a skill missed twice on modified questions has no level |
| Accepted when chosen | a skill missed twice on modified questions has no level |
| Needs Attention refused too | suggestions; a choice may become a goal only for a recent, not-Mastered skill of th; and 2 more |
| "Not Enough Evidence" taken as a level | a skill missed twice on modified questions has no level; every start, aim and end |
| Verdict: one level up from no level reached | every start, aim and end |
| Verdict: moved up from no level | every start, aim and end |
| Verdict: Mastered from no level not reached | every start, aim and end |
| Verdict: the same level counted as reached | the verdict, built with the real history builder; every start, aim and end |
| The first two, on the emulator | a skill with misses and no level is neither offered nor accepted |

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

**Re-cut on the launch chain, `d2f9ed119` (30 December 2026).** The rule and its reads are the audited ones, byte for byte. Three things moved:

1. **A class that names no district.** S1's `goalContext` was changed on 27 December (`unlabelledClassIsOf`, the integrator's ruling: while
   ONE district is known, such a class is that district's), and this function was not. So a student could set a goal and their own teacher was
   refused the page. Seen on the emulator. Now both ask the same question. Once a second district is known, or the teacher's staff record
   names another, it is refused as before; nobody else is let in. Held in `goalEvidenceCallable.test.mjs`, and end to end in
   `tests/integration/goalEvidence.test.mjs`. Red when: the new half is taken out; it is replaced by "any class"; by "any class with no label".
2. **Three tests of `goalEvidenceCallable.test.mjs` had gone stale; none is weaker.**
   - "anyone but the class's teacher" and "the class's teacher is answered, root too": they took root's address from `lib/auth`, which no longer
     has one (root is held as a fingerprint). So "root" was asked as the class's teacher. A made-up address now stands in as root, and the file
     checks that the server takes it as root. Every expected answer is as it was.
   - "the district must be known": it said "stamping off (as shipped)" and stood nothing in. Stamping has shipped on since R1, so it is now
     named off. **No district on the sign-in is still refused**, having read the class only: the ruling of 27 December
     (`districtTenancy.mjs`, "no label is that district's, under claimRequired too") lets such a caller into the request, and leaves this
     check, as `goalContext` leaves it for a student. It is a test of its own now, with one and with two districts known.
     A class naming no district is item 1.
3. **Counts:** `districtRequestCoverage.test.mjs`, 259 callables (258 and this one). `gradesIndexExemptions.test.mjs` has five listed places
   (four and this one); its two self-tests already prove every entry on this base, so E1's own form of them is not carried over.

**For E3, written down now:**
- Each student row carries `studentId`, which can be a district number. **It must never reach the printed copy.**
- The page says: "Assignments you have unpublished are not listed."
- The refusal past 100 accounts says turned-off ones are included; the page shows the server's words.

## E2: the student's "My goal" panel, on My Math Path's My Progress

No server function is new or changed. The panel calls S1's three: `getMyGoal` when My Progress opens, `suggestMyGoals` when
"Set a goal" is pressed, `setMyGoal` when "Set my goal" is.

- **`vite.config.js`**: the constant `globalThis.__STUDENT_GOALS__`, read from the district profile, and one line telling the
  build that the student goals modules run nothing when imported. (Not under `src/` or `functions/`, so no ledger row.)
- **`MyMathPathProgress.jsx`, `MyMathPathApp.jsx`** (b): the panel's place and its one prop, both inside a test of the constant.
- **`goals/goalPanelSlot.js`, `goals/MyGoalPanel.jsx`, `studentGoalModel.js`, `studentGoalService.js`** (b): new, reached only from there.

**Off, the whole browser build is byte for byte S1c's**, every file and every name. **On, no first-load file changes
either:** every one is the same, file by file, but for the content hashes inside file names, on sign-in and both Homes
(`studentGoalPanelFirstLoad.test.mjs` builds the app both ways). Raw gzip bytes still move by a few (0, 6 more and 5 fewer), as they do for
any edit to a screen fetched later: rewording one sentence of My Progress with goals off moved them by 3 to 7, 8 to 39 and 5 to 40.
The panel is in My Math Path's own file, fetched when a student opens it (14 KB more there, before
compression). A file of its own was tried and cost each Home about 1.1 KB, because the bundler split what it shares.

The first cut of this slice was not at zero with goals on (7, 58 and 79 bytes). Three things caused it: a small helper
(`districtFeatureRefusal.js`) that became a file of its own once two screens used it, and one more shared name in each of two
first-load files. The panel now has its own copy of each, and each copy has a test that fails if the original changes and it does not:

| Copy | Original | Test |
| --- | --- | --- |
| `GOAL_TIME_ZONE` | `weeklyPathGrade.mjs` `WEEK_TIME_ZONE` | `studentGoalPanel.test.mjs`, "the panel's own copies are the platform's" |
| `LEVELS`, the order of the levels | `masteryRule.mjs` `masteryStatusRank` | the same test |
| `districtHasNone`, how "your district has no goals" is read | `districtFeatureRefusal.js` | `studentGoalPanelFold.test.mjs`, "the service calls the three student functions" |

`studentGoalPanelFold.test.mjs` also keeps the three originals out of the goals modules. With goals on, `check-first-load-budget.mjs` says within
baseline; the baseline is not touched.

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

In a real browser (`tests/browser/studentGoalPanel.mjs`, run by hand, at 375 and 1366 pixels, light and dark; it fails on any console error or
warning, which is how a mixed `border` and `borderStyle` in the first cut would have been caught): a goal set by keyboard
alone; the teacher's read-only view and the Path Simulator draw no panel and make no call; no sideways scroll, no control under
44 pixels, text at 4.5 to 1.

Each mutant alone, and the tests it turned red (`studentGoalPanel.test.mjs`, `studentGoalPanelFold.test.mjs`,
`studentGoalPanelFirstLoad.test.mjs`):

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
| Mastered offered where it cannot be reached | Mastered is offered only where it can be reached, and once; changing the skill clears how far |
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
| Not now kept for ever | "Not now" is kept for the week and for one student; before any goal; and 8 more |
| Corrections offered | every choice offered is one the server accepts, and "do my Corrections |
| Not now leaves no way back | "Not now" puts the offer away and leaves a way back, which says the te |
| Suggestions asked for on opening | before any goal; three steps, choices only; and 5 more |
| Past goals hidden | a running goal shows its level now, the week and practice |
| Switched has no words | this week's tries are said as facts |
| Practice starts another skill | a running goal shows its level now, the week and practice |
| A goal offered beside a running one | three steps, choices only |
| No skill: silence | no skill to suggest, or suggestions that did not come |
| Week invented for a new goal | this week's tries are said as facts |
| Zone copy taken from the first load | goals on and goals off give the same first loads, file by file, for si; everything that reaches the panel is inside the fold |
| Refusal helper shared with the first load | goals on and goals off give the same first loads, file by file, for si; everything that reaches the panel is inside the fold |
| Level order taken from the first load | goals on and goals off give the same first loads, file by file, for si; everything that reaches the panel is inside the fold |
| Panel in a file of its own | goals on and goals off give the same first loads, file by file, for si |
| Zone copy wrong | the panel's own copies are the platform's; the day a new goal can be set is said in Central time, whatever the de; and 2 more |
| Levels out of order | the panel's own copies are the platform's; Mastered is offered only where it can be reached, and once; and 3 more |
| Target kept when the skill changes | changing the skill clears how far |
| One panel for every student | the panel is one student's |
| Aim worded from no level | Mastered is offered only where it can be reached, and once |


## E3: the teacher's goal evidence page, from the Standards dashboard

No server function is new or changed: the page asks E1's `getGoalEvidenceReport` and nothing else. It stores nothing.

- **`TexasStandardsDashboard.jsx`** (b): a "Goals" button and the page, both inside a test of `globalThis.__STUDENT_GOALS__`. The
  classes are the ones the dashboard already has, narrowed to those whose teacher of record is the signed-in teacher. No class
  list of any other screen is touched.
- **`goals/GoalEvidencePage.jsx`, `goalEvidenceModel.js`, `goalEvidenceService.js`** (b): new, reached only from there.
- **`vite.config.js`**: the three added to E2's line about modules that run nothing when imported. (No ledger row: not `src/`.)

**First load: nothing, on or off.** Off, every file of the whole browser build is identical to S1c's. On, every first-load file is identical but
for the content hashes in file names (`studentGoalPanelFirstLoad.test.mjs`, both screens together).

**The copy is built, not hidden.** It is an element of its own beside the app, drawn from `printedCopy()`, which holds only what the
teacher chose; while the page shows a report, any print, the browser's own included, prints that and nothing else. So a print
style cannot let a name through: with "No" chosen there is no name in it to let through. The rows carry no `studentId` at all.

What it does that the plan left open:

- **The page takes the dashboard's place** while it is open, with a Back button, so the dashboard's own percentages are not beside it.
- **The students choice goes back to No after each print**, and with the class or the dates.
- **With initials or names on a copy, every skill has its entry.** The floor of 3 is for copies without students.
- **One small skill or ten, the copy says the same words**, with no count, code or level.
- **A copy says "Unpublished assignments are not listed."**, the screen "Assignments you have unpublished are not listed.": a copy's reader
  may be someone else.
- **The dates on a copy carry the year.**

**Turning goals on needs four things, not one:** `studentGoals` on for the district; `stampNewWrites` on; the caller's sign-in carrying its
district, which only `issueDistrictClaim` gives; and the class record carrying the same district. Miss one and every goal function refuses.

**An old browser prints too much.** What prints is held to the copy by the CSS `:has()` rule: a browser too old for it (Chrome before 105, August 2022)
would print the whole page, students included.

In a real browser, run by hand: `tests/browser/goalEvidencePage.mjs` prints real PDFs and reads them back; `tests/browser/goalJourney.mjs` takes
one goal through both screens and the real functions on the Firestore emulator, with the real mastery trigger.

Each mutant alone, and the tests it turned red (`goalEvidencePage.test.mjs`, `studentGoalPanelFold.test.mjs`,
`studentGoalPanelFirstLoad.test.mjs`):

| Mutant | Tests it turned red |
| --- | --- |
| The button shown to root for another teacher's class | a teacher is offered their own classes only, root included |
| A class with no teacher offered to someone with no address | a teacher is offered their own classes only, root included |
| The page handed every class on the screen | the dashboard reaches the page only inside a test of the constant, for |
| The button outside the fold | built with goals off, the Standards dashboard is exactly what it is wi; the dashboard reaches the page only inside a test of the constant, for |
| The page outside the fold | built with goals off, the Standards dashboard is exactly what it is wi; the dashboard reaches the page only inside a test of the constant, for |
| A name in the title | a copy with no choice made has no student on it; with initials or names chosen, the copy has those and still never a st; and 2 more |
| The page title not put back | the students choice starts at No, is on the copy before any print, and |
| The title not set for a print | the students choice starts at No, is on the copy before any print, and |
| Students printed by default | the students choice starts at No, is on the copy before any print, and |
| Students put on every copy | a copy with no choice made has no student on it; with initials or names chosen, the copy has those and still never a st; and 2 more |
| Any other choice taken as names | with initials or names chosen, the copy has those and still never a st |
| The choice kept after a print | the students choice starts at No, is on the copy before any print, and |
| The choice kept when the dates change | changing the dates puts the students choice back to No, so names chos |
| Names given for initials | with initials or names chosen, the copy has those and still never a st |
| A nameless student named by id | with initials or names chosen, the copy has those and still never a st; the page shows the report as the server gave it, says it is not a rati |
| The student id left in a row | with initials or names chosen, the copy has those and still never a st |
| The floor at 2 | on a copy without students, a skill fewer than 3 chose has no entry, l |
| The floor removed | on a copy without students, a skill fewer than 3 chose has no entry, l |
| The small skills named | on a copy without students, a skill fewer than 3 chose has no entry, l |
| The small skills not said | on a copy without students, a skill fewer than 3 chose has no entry, l |
| "not a rating" off the screen | the page shows the report as the server gave it, says it is not a rati |
| "not a rating" off the copy | both "not a rating" lines and the one T-TESS line are on the copy, wit |
| The T-TESS line off the copy | both "not a rating" lines and the one T-TESS line are on the copy, wit; the page shows the report as the server gave it, says it is not a rati |
| The T-TESS line on the screen | the page shows the report as the server gave it, says it is not a rati |
| The T-TESS line worded differently | both "not a rating" lines and the one T-TESS line are on the copy, wit |
| Totals shown past the limit | a level the history no longer keeps, and each limit, is said plainly |
| A limit not said | a level the history no longer keeps, and each limit, is said plainly |
| "I" said about an assignment | no assignment is described with "I" |
| Created said as opened | no assignment is described with "I" |
| One class shown for another | each class has a report component of its own |
| A late answer shown | changing the dates takes the old report away, screen and copy, until t |
| The old report left up while another loads | changing the dates takes the old report away, screen and copy, until t |
| A failure asked for again by itself | dates are asked for as chosen |
| A refusal offers Try again | dates are asked for as chosen |
| The dates not sent | dates are asked for as chosen |
| The notes left off the copy | both "not a rating" lines and the one T-TESS line are on the copy, wit |
| Unpublished not said | the page shows the report as the server gave it, says it is not a rati |
| "you" on the copy | both "not a rating" lines and the one T-TESS line are on the copy, wit |
| A percentage shown | both "not a rating" lines and the one T-TESS line are on the copy, wit; the page shows the report as the server gave it, says it is not a rati |
| A level no longer on record hidden | a level the history no longer keeps, and each limit, is said plainly |
| A combined goal has no words | with initials or names chosen, the copy has those and still never a st |
| The page modules not marked | built with goals off, the Standards dashboard is exactly what it is wi |


## E3-SMALL-NUMBERS: small numbers on a printed copy without students (the owner's Q186)

`printedCopy()` in `goalEvidenceModel.js` and nothing else of the product. A copy without students has no numbers, skills or levels, and one sentence
instead, when:

- the class has fewer than 10 students, or only 1 or 2 students have set a goal: "Too few students to show numbers without names.";
- every student of the class is on the same one of the four lines, "still running" included: "These numbers would describe every student."

Its limit lines go too, as each says what is missing from numbers that are not there. The title, the dates, both "not a rating" lines, the teacher's
own notes and the T-TESS line stay. A copy with initials or names, and the screen, are as they were. A class of 10 or more where nobody set a goal
says "0 set a goal". Past 500 goals the copy says so, as before.

E3's tests and its browser check had a class of five, so their class now has ten: five more with no goal. What they asked for is the same, but for
three things the rule changes: the copy of the check's class of two, the journey's class of one, and the page's "10 students in the class".

Each mutant alone, and the tests it turned red (`goalEvidencePage.test.mjs`):

| Mutant | Tests it turned red |
| --- | --- |
| Class floor 9 | a copy without students has no numbers, skills or levels for a class o; nor when every student of a class of 10 or more is on the same line, w |
| Class floor 11 | on a copy without students, a skill fewer than 3 chose has no entry, l; a copy without students has no numbers, skills or levels for a class o; nor when every student of a class of 10 or more is on the same line, w; no assignment is described with "I"; a My Path recommendation of the t |
| Class size not asked | a copy without students has no numbers, skills or levels for a class o; nor when every student of a class of 10 or more is on the same line, w |
| Goals floor at 2 | nor when only 1 or 2 students set a goal, however large the class; 3 h |
| Goals floor at 4 | on a copy without students, a skill fewer than 3 chose has no entry, l; nor when only 1 or 2 students set a goal, however large the class; 3 h |
| Goals not asked | nor when only 1 or 2 students set a goal, however large the class; 3 h |
| No goals counted as few | nor when only 1 or 2 students set a goal, however large the class; 3 h |
| Same line not asked | nor when every student of a class of 10 or more is on the same line, w |
| Reached left out | nor when every student of a class of 10 or more is on the same line, w |
| Moved up left out | nor when every student of a class of 10 or more is on the same line, w |
| Not yet left out | nor when every student of a class of 10 or more is on the same line, w |
| Running left out | nor when every student of a class of 10 or more is on the same line, w |
| The two sentences swapped | nor when every student of a class of 10 or more is on the same line, w |
| Names copies ruled too | a copy with initials or names is not changed by any of the three |
| Skills left on | a copy without students has no numbers, skills or levels for a class o; nor when only 1 or 2 students set a goal, however large the class; 3 h; nor when every student of a class of 10 or more is on the same line, w |
| Totals left on | a copy without students has no numbers, skills or levels for a class o; nor when only 1 or 2 students set a goal, however large the class; 3 h; nor when every student of a class of 10 or more is on the same line, w |
| Counts left on | a copy without students has no numbers, skills or levels for a class o; nor when only 1 or 2 students set a goal, however large the class; 3 h; nor when every student of a class of 10 or more is on the same line, w |
| Limits left on | a copy without students has no numbers, skills or levels for a class o |
| Past the 500 limit | past the 500-goal limit the copy says that, as before, and not that th |


## E3-SMALL-NUMBERS-WORDS: its two wordings (the owner's Q206)

- For a class of 10 or more on one line, the copy says "Numbers are left out because they would describe every student." This replaces the
  sentence given above.
- The page says the copy's own sentence beside "Include students" while "No" is chosen, before the print. With initials or names chosen, or when the
  copy has its numbers, it says nothing. The rule is asked once, in `copyWithoutNumbers()`, so the screen and the copy cannot disagree.

Each mutant alone, and the tests it turned red (`goalEvidencePage.test.mjs`):

| Mutant | Tests it turned red |
| --- | --- |
| Not said on the screen | while "No" is chosen, the screen says beside the choice that the copy  |
| Said with initials or names too | while "No" is chosen, the screen says beside the choice that the copy  |
| Said for every class | while "No" is chosen, the screen says beside the choice that the copy  |
| The old sentence | nor when every student of a class of 10 or more is on the same line, w |

## E2-OWN-WORDS-ARE-READ: the owner's sentence beside the box for a student's own words (Q232)

E2 draws that box with nothing beside it. No student can meet it: it needs goals on, and the setting `studentGoalOwnWords`, off until the data
agreement. The owner decided the sentence on 22 December and asked for it before goals are switched on. It is beside the box, word for word, and
is read with it by a screen reader (`aria-describedby`). `studentGoalPanel.test.mjs` pins the words and the tie, and fails for any box in the goals
screens without it. The student's words are kept and sent as before. `tests/browser/studentGoalPanel.mjs` has a new scene for it: the box and
its sentence, phone and desk, light and dark, found by what a screen reader is told.

| Mutant | Test it turned red |
| --- | --- |
| The sentence left out; a word of it changed; not tied to the box | typed words: a box only where the district turned them on |
| A second box without it | every box a student can type in |

## E3-EVIDENCE-LINE: the last line of a printed copy, in the owner's words (Q216)

The owner decided on 22 December that a printed copy ends "I may use this page as my own evidence for my appraisal. It is not a rating.", at the January restack, in place of the line that
named T-TESS (Q140, item 5). It names no system. The checks that looked for "T-TESS" would have passed without checking anything, so they look for
the new line, and for "appraisal" where nothing about it may be. One is stricter: the line is on the whole page once, on the copy.
Turned red by: the old line; the line on the screen as well; the line off the copy.
