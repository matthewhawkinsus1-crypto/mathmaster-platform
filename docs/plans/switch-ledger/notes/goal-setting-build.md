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
