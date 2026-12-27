# One level for a student on every teacher screen (EV-2), and the "Above Level" rule (Q605)

27 December 2026. Lane: demo school administrator. `EV-2` and the rule are in `slice-patches/one-level/`. They change nothing for anyone until the owner turns `LESSON_WORK_ON_TEACHER_SCREENS` on. The two changes to My Math Path (Q613 and Q619) are patches of their own, below, and do not wait for that. Everything below was measured in the made-up school (13 classes, 238 students in a class). The live site was not opened.

## The result

| Switches in the made-up school | Students whose level differs between any two screens |
| --- | --- |
| EV-1 on, without EV-2 | **235 of 238** |
| EV-1 and EV-2 on | **0 of 238** |
| EV-1, EV-2 and the "Above Level" rule on | **0 of 238** |
| The same, with the five small patches too | **0 of 238** |

- **Read for all 238:** Students, Weekly Path, both Gradebook badges and the student panel. The Analytics group never contradicts the level, and CCMR's "Course mastery" is the panel's own figure.
- **Read for every eighth student (30), with all three on:** the student's own page, on two tabs, and the panel opened from Home. All agree. One of the 30 is in no class, so there was no class screen to compare with; the page and the panel both say "Not enough work yet".
- **Two students in no class** appear only on the all-classes screens and are left out of the 238.

| | Off, as today | On |
| --- | --- | --- |
| Analytics | [strands empty](2026-12-27-one-level-on-every-screen/analytics-off.jpg) | [strands filled](2026-12-27-one-level-on-every-screen/analytics-on.jpg) |
| Groups | [all 17 "Not enough work yet"](2026-12-27-one-level-on-every-screen/groups-off.jpg) | [placed](2026-12-27-one-level-on-every-screen/groups-on.jpg) |
| Weekly Path | [picture](2026-12-27-one-level-on-every-screen/weekly-path-off.jpg) | [picture](2026-12-27-one-level-on-every-screen/weekly-path-on.jpg) |
| Gradebook | [picture](2026-12-27-one-level-on-every-screen/gradebook-off.jpg) | [picture](2026-12-27-one-level-on-every-screen/gradebook-on.jpg) |
| CCMR | [picture](2026-12-27-one-level-on-every-screen/ccmr-off.jpg) | [picture](2026-12-27-one-level-on-every-screen/ccmr-on.jpg) |
| Student panel, Hugo Iyer | [picture](2026-12-27-one-level-on-every-screen/hugo-off.jpg) | [EV-2: "Above Level"](2026-12-27-one-level-on-every-screen/hugo-on.jpg), [with the rule: "Below Level"](2026-12-27-one-level-on-every-screen/hugo-rule.jpg) |

## A repair for every teacher, now: the page no longer stops for a second at each answer

`TEACHER-RECORDS-READ-ONCE.patch` has no switch. It changes no screen, word, number or read of the database. When one student answers, the teacher's page read every student's record again, up to four times each. It now reads that one student's.

Time the page is blocked after one student's record is written: the sum of long tasks, three tries, in ms, with `LESSON_WORK_ON_TEACHER_SCREENS` off.

| Screen | 240 students, today | with the patch | 165 students of up to 60 lessons, today | with the patch |
| --- | --- | --- | --- | --- |
| Grades | 466, 454, 445 | **287, 208, 210** | 1446, 1307, 1423 | **337, 202, 195** |
| Weekly Path | 447, 523, 547 | **214, 201, 294** | 1357, 1267, 1407 | **202, 183, 265** |
| Parent Contacts | 404, 275, 292 | **201, 95, 108** | 1266, 1189, 1107 | **126, 74, 80** |

- **A limit of the measurement.** The made-up school copies a record to read it, and the real database builds it from its own store. The number of reads saved is the same; the time saved may not be.
- **Records are now shared between one reading and the next,** so nothing may change one in place. I locked every record in a made-up school and went through all 23 of the teacher's screens, as a teacher and as an administrator, with the switch off and on, with a student's record written on each. Nothing tried to change one. A change I planted was caught.
- **It goes with `WEEKLY-PLANNER-FROM-TEACHER-KIT`,** which takes the weekly planner out of a student's first load (Q618, yes). The two together on main `7205e19b4`: a student's Home **1,693 bytes less** (654,669 to 652,976), a teacher's 388 more (769,089 to 769,477), compressed.

### The first set, for main `7205e19b4`

| Patch, in this order | Tree after it | sha256 begins |
| --- | --- | --- |
| `TEACHER-RECORDS-READ-ONCE.patch` | `859f4eec9c93` | `4b0811314962` |
| `WEEKLY-PLANNER-FROM-TEACHER-KIT-ON-MAIN.patch` | **`67a82589dded`** | `aea024920616` |

The `-ON-MAIN` file differs from the plain one only in the switch ledger: the row audit eight found, which belongs to another patch of the fourth set, is left out. Its tree is not audit eight's expected `bd73887123cb`, because this cut also adds the test audit eight asked for and one line to the note. On the fourth set, use the plain file.

**The full platform run on this tree** (`67a82589dded`): 24,707 tests, 24,705 pass, 2 skipped, none fail.

### For the release before 10 January: Q613 and Q619 on the next main

They need **nothing from the fourth set**. Cut on the next main (`26c1c1a7f`) joined with the first set (#1022, `da4814e99`), tree `1e62e69579bf`. They also apply on today's main with the first set. On the newer next main `54ecf00dc` they apply unchanged, to tree `ce78330ca70a`. Audit eight has read both: TAKE.

| Patch, in this order | Tree after it | sha256 begins |
| --- | --- | --- |
| `PATH-PURPOSE-ON-ITS-OWN-ON-NEXT-MAIN.patch` | `998d3ddf5852` | `e5ac6aa1784a` |
| `COURSE-LEVEL-IN-MY-MATH-PATH-ON-NEXT-MAIN.patch` (Q613 and Q619 in one) | **`065a928c913c`** | `900bed5e0f3f` |

**Then Q634,** on `54ecf00dc` with the pair (`ce78330ca70a`): `NEW-SKILLS-AT-COURSE-LEVEL-ON-NEXT-MAIN.patch`, sha256 `b1a3ef18f71b`, to tree **`c53c5e84909f`**. It goes before or after the four small patches; with them the tree is `18aff2f96c3d` either way.

- **The first patch is new.** The rule alone added 428 bytes to a student's first Home, because Home loaded the whole file that chooses a week for three constants. They now have a file of their own, word for word, and nothing a person sees changes.
- **First load with both,** against the same tree without them: a student's Home **5,153 bytes less**, a teacher's 262 more. The owner said yes to about 1 KB in all for a teacher (Q633).
- **The same weeks:** all 5,600 made-up weeks come out exactly as with the patches audit eight read.
- **Release by Saturday 9 January.** From Sunday the build and the release refuse, until the date is moved to a later Sunday.
- **One wording shows as soon as this is live,** with no switch: "course level, until that work holds" on a student's Learning Profile (Q632). The owner said yes on 27 December.
- **On a teacher's Learning Profile** such a student still reads "Above Level", beside a week that has no Challenge, until the "Above Level" rule for teacher screens (Q605) goes on with its switch.
- **Two tests changed:** they listed the week-choosing files among what Home loads. They now fail if Home ever loads them again.
- Checks: 2,451 related tests pass, none fail; the My Math Path emulator journey passes (54); the ledger is complete; lint has no errors. **The full platform run** on the newer tree `ce78330ca70a`: 24,950 tests, 24,948 pass, 2 skipped, none fail.

**What the rest stands on.** Tried on the tree above:

- The four Administration and coverage patches (`CLASSES-BEFORE-REPAIRS-2`, `MAINTENANCE-BOX`, `DELETE-BEHIND-MORE`, `COVERAGE-TABLE-PLAIN-WORDS`): nothing. Their code applies as it is; only the ledger rows need cutting again.
- `EV-1`, `EV-1-VITE`, `EV-2`, the "Above Level" rule and `LEVELS-FILL-IN`: five patches of the fourth set, `TEACHER-SCREEN-WORDS`, `NOT-ENOUGH-WORK-YET-WORDS` and the three that change the Learning Profile (its skill names, its fit on a phone, DOK on one line).
- `ON-TRACK-NOTHING-DONE-5`: `NOT-ENOUGH-WORK-YET-WORDS`, for one test.

Once Q613 and Q619 are on main, the "Above Level" rule and what follows it must be cut again, because its file is then already there.

## Cut again after audit eight

**1. With the switch on, an answer now costs no more than with it off.** Measured the same way, in ms:

| Screen | 240 students: on, before | **on, now** | 165 of up to 60 lessons: on, before | **on, now** |
| --- | --- | --- | --- | --- |
| Grades | 1373, 1407, 1437 | **315, 242, 225** | about 5,600 to 6,100 | **311, 199, 203** |
| Weekly Path | 1315, 1324, 1342 | **254, 220, 348** | about 5,600 to 6,100 | **299, 217, 195** |
| Parent Contacts | 1202, 1234, 1439 | **192, 96, 99** | about 5,600 to 6,100 | **75, 78, 154** |
| Students | 1187, 1029, 1051 | **98, 102, 215** | not measured | **134, 127, 125** |
| Analytics | 1067, 997, 942 | **209, 97, 90** | not measured | **69, 74, 149** |

- A student is counted again only if the record holds something else than last time. The whole record is compared (`sameRecord.js`).
- A student is counted when a screen first reads them, so a screen of one class counts one class, and Parent Contacts, Grade Export and Tests count nobody.
- **Not solved: the first opening.** Students and Analytics list everyone, so the first time one of them is opened everyone is counted once. Longest stop, in ms:

| First opening | Off | On, before | On, now |
| --- | --- | --- | --- |
| Students, 240 students | 95 | 964 | 958 |
| Analytics, 240 students | 84 | 828 | 788 |
| Students, 165 of up to 60 lessons | 367 | 4,066 | **4,139** |
| Analytics, 165 of up to 60 lessons | 357 | 4,060 | **4,009** |
| Grades, 165 of up to 60 lessons | 368 | 3,954 | 373 |
| Weekly Path, 165 of up to 60 lessons | 355 | 3,864 | 907 |

That was the one part not solved, and audit eight found it wider: moving from Home to Students or Analytics counted everybody again each time. Both are fixed by a patch of their own, next.

### The levels fill in (`LEVELS-FILL-IN.patch`, last in the order)

The screen opens as it does with the switch off. Students are then counted a few at a time, with the page free in between.

Longest single stop in the first seconds after opening, two tries, in ms:

| First opening | Off | On, with this patch | On, before it |
| --- | --- | --- | --- |
| Students, 240 students | 98, 94 | **94, 86** | 958 |
| Analytics, 240 students | 98, 92 | **91, 90** | 788 |
| Students, 165 of up to 60 lessons | 350, 372 | **419, 353** | 4,139 |
| Analytics, 165 of up to 60 lessons | 377, 339 | **364, 373** | 4,009 |

The long stop that is left is the page reading the records, and it is there with the switch off too. While the students are counted, and as their levels appear, the longest stop I saw was 73 ms, and most were under 50. (React's production build, where the older tables above used its slower development build; the "before" column is from those.)

- **While a student is counted**, Students, Weekly Path and the Gradebook say "Counting…" in their place. It is never a level and never "Not enough work yet".
- **Screens that add a class or a school up wait until everyone is counted:** Analytics, CCMR Readiness, Demand & Complexity, and To review's groups. They say "Counting this work: 40 of 165 students so far." A total of half a class would be wrong.
- **It ends where `EV-2` did:** read again in the browser, 0 of 238 differ between Students, Weekly Path and the Gradebook, and the same 113 are "Above Level". With 165 students of up to 60 lessons the last level was there about 7 seconds after opening, with a test run going beside it.
- **Nobody is counted twice.** I went Students, Home, Students, Analytics, Weekly Path, Home, Analytics: 165 students were counted on the first opening and none after it. Only a student whose record holds something else, or a lesson they have answers in, is counted again.
- **The student who answers, and the one who is opened, are counted at once.**
- **The limit is one student.** Counting one student with 60 lessons takes about 20 ms here, and that piece is not cut up further. A slow Chromebook will take longer over each.
- **An answer does not send a screen back to "Counting".** Audit eight found that it did on a slow computer. Until a newer count is ready, a student's last level stands, so the one who answered can show the level from before that answer for a moment. With the computer slowed six times and 240 students, three answers on each screen: nobody on Students read "Counting" again and Analytics stayed. Without the fix, up to 227 did and Analytics went away each time.
- **A record that cannot be counted holds up nobody.** That student reads "Could not be counted" and everyone after is counted. The screens that add everyone up put that student with those who have not enough work yet.
- **New wordings, the owner's yes to Q632:** "Counting…", "Counting this work: 40 of 165 students so far.", "Could not be counted" and "This student's lessons could not be counted."

**2. "To review" makes its groups from the same levels.** Quillfen, Algebra I Period 2: 4 students "Below Level" on Students, and To review now says "Course-access support, 4 students". It said that no pattern was large enough.

**3 and 4. New words, the owner's yes to Q620** (they show only with the switch on; the first is written in one place, `pathLevelWords.js`):

| Where | Words |
| --- | --- |
| The student panel, under "My Math Path"; the Students list, at the top; a student's Overview, under the level | "My Math Path counts its own practice, not lessons, so its level can differ." |
| Learning Profile, beside "Working difficulty" | "The hardest questions this student gets right most of the time." |
| After it, when the level is "Below Level" by the new rule | "Harder questions: 6 of 8 right. Grade-level questions: 19 of 42 right." |
| The same place, and Analytics' groups, for "On Level" from fewer than four course-level answers. It replaces "Grade-level work is holding. Nothing specific is in the way." | "Not enough grade-level work yet to say more." |

**The first sentence is now the owner's Q628:** "The level counts work in every lesson. My Math Path does not, so the two can differ." It is true also of lessons stored in the older flat format, which My Math Path does count. `EV-2` is cut again with it; the patches after `EV-2` are the same files, and only their trees move.

**5.** Analytics handing its groups no levels now turns a test red.

The levels were counted again on this cut: none of 238 differ between Students, Weekly Path and the Gradebook, and the same 113 are "Above Level".

## The patches

Apply in this order on the fourth set's tree `88e52fb3442d`:

| Patch | Tree after it | sha256 begins |
| --- | --- | --- |
| `TEACHER-RECORDS-READ-ONCE.patch` | `d6f499935833` | `4b0811314962` |
| `EV-1.patch` (another lane's) | `1b5a364c4ed5` | |
| `EV-1-VITE.patch` (another lane's) | `1d259b1e7706` | |
| `EV-2.patch` | `c23cf0c4e2e9` | `5b240b4e9a39` |
| `ABOVE-LEVEL-NEEDS-COURSE-LEVEL.patch` | `23f8dc7dae43` | `2a7e7f2fd60d` |
| `ABOVE-LEVEL-IN-MY-MATH-PATH.patch` (Q613) | `0cb56004ab23` | `5362912c6200` |
| `REVIEW-AT-COURSE-LEVEL.patch` (Q619) | `8821428e23c9` | `8fb0a44f0885` |
| `WEEKLY-PLANNER-FROM-TEACHER-KIT.patch` (Q618) | `396465c36f72` | `5c4e1589fea2` |
| The [five small patches](2026-12-27-administrator-small-patches.md) | `53ffdcfdf73a` | |
| `LEVELS-FILL-IN.patch` | `5d0a795e1b80` | `371d44f4b91b` |
| `REVIEW-NEVER-REPEATS-A-SKILL-TEST.patch` (a test only, for Q613) | **`ba39faf17684`** | `e00dd2c10143` |

`WEEKLY-PLANNER-FROM-TEACHER-KIT` can also go second, straight after `TEACHER-RECORDS-READ-ONCE`; the last tree is the same. Without Q613 and Q619, the last small patch and `LEVELS-FILL-IN` refuse (their ledger rows sit beside Q613's), and I would cut them again.

- **`EV-2`** uses EV-1's switch, `LESSON_WORK_ON_TEACHER_SCREENS`. It replaces `EV-1C`: CCMR is included.
- **The rule** has no switch of its own: the owner said yes on 27 December (Q605). Only the levels behind EV-1's switch ask it.
- **One meeting point.** `EV-1` and `ON-TRACK-NOTHING-DONE-5` change the same import line of the Students screen. After `EV-1`, use `ON-TRACK-NOTHING-DONE-5-AFTER-EV.patch` instead ([the small patches](2026-12-27-administrator-small-patches.md)).

### The limits you set

| Limit | Result |
| --- | --- |
| Off: byte for byte | Yes, but for one line. `EV-2` and the rule: 774 built files are the same as with `TEACHER-RECORDS-READ-ONCE` alone and 4 differ only by the time and commit stamped in every build. `LEVELS-FILL-IN` changes no file but those 4 and the order of one list. The file of To review, in the new teacher view, now names one more file, which that screen already loads; the 2 lists of files say so too |
| The shared reader | `masteryEngine.js` and `functions/` are not touched |
| Grades, stored weeks, what a student is given | `EV-2` and Q605 change nothing (Q613, below, does). The "My Math Path" line in the panel still shows the Path's own reading, "Not enough work yet" for all 238 |
| New reads per student | None |
| First load, off | No byte from these two |
| First load, on (compressed) | With every patch here: a student's Home 653,782 bytes, 386 more than off. A teacher's Home 769,767, 1,455 more; 716 of those are `LEVELS-FILL-IN`. The file that works the levels out is fetched only when a screen that shows them opens |

**One case that can still differ, as it can today.** The panel opened from Home reads one record for the student. If that student's answers are kept in the separate detail records and some of their questions were modified, the panel does not see which, and its level can differ from Weekly Path's. The made-up school has no such student, so I did not see it happen. Closing it costs one read for each separately stored assignment of that one student, each time a panel is opened from Home. I did not add it.

## The "Above Level" rule (Q605)

**In one sentence:** a teacher no longer reads "Above Level" for a student who gets a few hard questions right but is under 70% on course-level work.

**The rule.** "Above Level" also needs course-level work that holds: **difficulty 3, four answers or more, 70% right**. Difficulty 3 is what the platform calls "the normal independent course expectation"; in my made-up lessons those are the DOK 2 questions.

| Course-level work of a student who reads "Above Level" | With the rule |
| --- | --- |
| Four answers or more, 70% or over | "Above Level" |
| Four answers or more, under 70% | "Below Level": what the same work already reads without the harder answers |
| Fewer than four answers | "On Level" |

**12 of the 238 change**, all from "Above Level" to "Below Level" (125 become 113). It is the same 12 for three, four, six or eight answers, and for difficulty 3 or DOK 2, because everyone "Above Level" there has 19 or more course-level answers. Real classes early in the year will have fewer, so this school cannot tell you whether four is the right number.

**If the owner prefers "On Level"** for those students, it is one word in the patch.

## The same rule in My Math Path (Q613)

The owner's yes was "review instead of an extension". A student who reads "Above Level" only from hard questions, while course-level work does not hold, now gets review in place of the Challenge. The college-and-career test session becomes review too.

- **Nothing else in the week moves.** The week is chosen as it was, and then only those sessions are replaced. My first cut planned the whole week again, and audit eight found that a Standard week of three sessions could lose its only retention check. In all 5,600 made-up weeks I compared (both courses, Standard and Honors, 3 to 6 sessions): **no week lost a retention check, no other session changed its skill or its kind, and none has a different number of sessions.** 160 Challenge or exam sessions became review.
- **Two Challenges stay:** one on a skill the teacher pinned, and the Honors student's with fewer than four course-level answers, whose level is then "On Level", where every Honors week has one.
- **If a teacher requires college-and-career test practice,** such a student's week has none. The stored week records it, but no screen shows it, as today for any week the planner could not give one to.
- **The Learning Profile tab now plans by the class's own first day,** so it agrees with the student's week for a class that begins on Sunday.
- **It reaches weeks that begin on Sunday 10 January 2027 or later** (`COURSE_LEVEL_WEEKS_FROM` in `aboveLevelRule.js`). **If the release is on or after that day, move the date to a later Sunday first.**
- **Two things stop a late release.** `release-firebase.mjs` refuses to print its plan. The site's own build (`build:firebase`, which `npm run deploy:hosting` and a typed `firebase deploy` both run) now asks what is live and refuses too.
- **The build's limit:** if it cannot read the live build, or that commit is not in the checkout, it can only print a warning and go on. So the release step stays: **look at that date before you release.** In CI it asks nothing, because CI puts nothing up.
- **A week already made never changes.** The server stores a week once and hands the same one back. A week that began before the date is planned the old way even if the student first opens it late.
- **One rule, one file.** The teachers' levels and the week both ask `aboveLevelRule.js`.
- **The answers it looks at are not the same.** Teachers' levels count lessons; My Math Path counts only its own answers (the owner's EV3). So a student can be "Above Level" on a teacher's screen and not in the Path, or the other way round.
- **It does not wait for `LESSON_WORK_ON_TEACHER_SCREENS`.**

## Review at the level a student is failing (Q619)

The same student had review asked at difficulty 4, the hardest questions they get right. Now it is asked at difficulty 3, course level, until that work holds.

- **Only** a student with four or more course-level answers under 70%, only their review sessions, and only in weeks from the same date. The review they can swap in follows too.
- **No other student's difficulty moves.** Which skills are in the week is not changed, nor how deep the thinking asked for is. In the 5,600 weeks, 1,348 reviews that were there already moved from 4 to 3.
- A teacher's "Difficulty and depth" line says "course level, until that work holds". The owner said yes to these words (Q632).

## New skills at that level too (Q634)

The owner's yes of 27 December. Such a student's week asked new skills at difficulty 4 and review at 3, so new skills were the harder part. Now both are asked at 3 until course-level work holds at 70%.

- **Same students, same date and same rule as Q619.** What the student can swap in follows.
- **In 5,600 made-up weeks** 480 change. In them 1,256 current-learning sessions go from 4 to 3, and nothing else moves: not a skill, a kind of session, a number of sessions, or how deep the thinking asked for is.
- **Still asked at 4 for such a student:** a retention check, and a Challenge the teacher pinned.
- **Nothing is added** to anyone's first Home.

### Five made-up students, the week of 11 January, before and after all three

The number is the difficulty asked for.

| Student | Before | After |
| --- | --- | --- |
| **Ada.** 12 of 39 at course level, 5 of 7 hard; two skills just mastered | A.9A and A.9B current learning (4), A.2E review (4), **A.2A Challenge (4)** | A.9A and A.9B current learning **(3)**, A.2E review **(3)**, **A.12A review (3)** |
| **Ben.** 10 of 20 at course level, 8 of 10 hard; nothing mastered | A.9A and A.9B current learning (4), A.12A and A.2A review (4) | The same skills, all at **(3)**: there was no Challenge to replace |
| **Cam.** Honors. 9 of 20 at course level, 8 of 10 hard; three just mastered | A.9A and A.9B current learning (4), A.2E review (4), **A.2A Challenge (4)**, A.4C review (4) | A.9A and A.9B current learning **(3)**, A.2E review **(3)**, **A.12A review (3)**, A.4C review **(3)** |
| **Dee.** 2 of 3 at course level, 12 of 14 hard; three just mastered | A.9A and A.9B current learning (4), A.2E review (4), **A.2A Challenge (4)** | A.9A and A.9B current learning (4), A.2E review (4), **A.4C review (4)**: too few course-level answers to say they are failing |
| **Eli.** 16 of 20 at course level, 8 of 10 hard; three just mastered | A.9A and A.9B current learning, A.2E review, A.2A Challenge (all 4) | The same: course-level work holds |

### What the student sees

A made-up student's own My Math Path in a browser: three skills just mastered, 12 of 39 at course level, 5 of 7 hard.

| Opened on | Session 4 of 4 |
| --- | --- |
| Wednesday 6 January, before the date | **Challenge**: Writing linear equations from a point and slope. "You have shown this, so here is a version that goes further." |
| Wednesday 13 January, after it | **Review**: Linear models from data. "Extra practice with a skill from your course." |

Sessions 1 to 3 are the same, nothing on the page says that anything changed, and there was no page error at computer or phone width.

### Does the server need anything?

**No functions deploy and no Path publish.** The week is planned in the student's browser, so releasing the site is enough. The server plans only to check that a short week is not too short. It passes no answers, so its level is always "Not enough work yet" and the rule has nothing to act on. The next functions deploy will copy the rule's file along with the planner, and it does nothing there.

### Every reader

| Reader | Reached? |
| --- | --- |
| `MyMathPathApp.jsx`: the student's week, a teacher's read-only view of it, and the Path simulator | **Yes: this is what students are given** |
| `useTeacherLearningPaths.js` (Weekly Path table and Gradebook), `useTeacherAnalytics.js` (student panel), `StudentsRoster.jsx` (Learning Profile tab) | **Yes, the plan they preview.** The levels they print are not changed by this patch |
| `WeeklyPathExplainer.jsx`: how a simulated week was built | **Yes, the plan and the level beside it** |
| `mastery/lessonEvidenceProfiles.js`: teachers' levels with `EV-1` on | By the Q605 patch |
| `functions/lib/weeklyPathServerPlan.js`: the server's check of a short week | It runs, and never changes anything |
| `App.jsx` (adapting an assignment), `simulatedLearner.js`, `adaptivePreview.js`, `parentSummaryGenerator.js` | No |

### First load

Compressed, with the switch off, against the fourth set alone. With every patch on this page and the small ones, a student's Home is **1,266 bytes less**. A teacher's is 1,105 more: about 0.6 KB is the planner the owner said yes to (Q618), and about 0.4 KB is Q613 and Q619.

## Words I would propose for faults 5, 6 and 8 (not built)

**5. "Advanced" can rest on three answers** (30 of 180 "Advanced" areas have three to five).
- Under six answers, in place of "Advanced": **"Strong start: 3 answers so far"**.
- From six answers: **"Advanced"**, as now.

**6. "Attempts" means questions answered.**
- Column heading "Attempts" becomes **"Questions answered"**, and the percentage's heading becomes **"Right in the end"**.
- One line under the table: **"A question counts as right if any try was right. Item Analysis also shows the first try, so its numbers can be lower."**

**8. "Evidence confidence: High · 2 skills with evidence"** beside "Not enough work yet".
- When there is no level yet: **"Answers so far are consistent, on 2 skills. A level needs 3."** The number needed is read from the rule, not typed.
- When there is a level: **"High, from 5 skills"**.

## Something new the pictures showed

**"Below Level" beside a high CCMR "Course mastery".** One in three of the made-up students who read "Below Level" with everything on (31 of 93) shows 70% or more there, and 5 show 80% or more. They are different measures: the level asks how a student does on questions of course-level difficulty, and mastery averages standards, with easier questions included. With both on teachers' screens, someone will ask. One line on the CCMR screen would answer it: **"Course mastery averages every standard a student has worked on. A level looks at how hard the questions were."** Not built.

## Checks

- **Q634:** 1,740 related tests and the My Math Path emulator journey pass. **The full platform run** on `c53c5e84909f`: 24,950 tests, 24,948 pass, 2 skipped, none fail. Audit eight has read it: TAKE. Release it by Saturday 9 January, with the pair.
- **The full runs named below** were on the cut before Q628's sentence went into `EV-2`. After it, the 38 tests of the levels pass.

- New tests: 1 for the records, 2 for the planner, 14 for `EV-2`, 7 for the rule, 15 for Q613 and Q619, 10 for the levels filling in. The switch ledger is complete after every patch.
- **Every fault audit eight planted that no test caught** now has a test: the course left out of what a count is kept under, the release's refusal taken out, the explainer's level, and the planner's three.
- **Full platform run on all patches but `LEVELS-FILL-IN`:** 25,008 tests, 25,006 pass, 2 skipped, none fail. One line of one note has changed since.
- **The full platform run on the tree before this cut** (`439a15e1a474`): 25,019 tests, 25,016 pass, 2 skipped, **1 failed, and it was right.** `LEVELS-FILL-IN` read a field that ordinary profiles do not have, to say why a student could not be counted. The sentence now goes another way, and the words on the screen are the same. **On this cut,** `535e42c304af`: 25,019 tests, 25,017 pass, 2 skipped, none fail. Audit eight has read it: TAKE. One gap is kept for the next cut: no test holds "This student's lessons could not be counted." on the Learning Profile itself.
- **Emulator suites:** the stored-copy journey (a teacher signs in, opens Grades and signs out), the real-rules lesson journey and the My Math Path journey pass on the first set (built on main). The first and third also pass on every patch together. The other emulator suites do not touch these files and were not run.
