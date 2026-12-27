# One level for a student on every teacher screen (EV-2), and the "Above Level" rule (Q605)

27 December 2026. Lane: demo school administrator. Two patches in `slice-patches/one-level/`. Nothing changes for anyone until the owner turns `LESSON_WORK_ON_TEACHER_SCREENS` on. Everything below was measured in the made-up school (13 classes, 238 students in a class). The live site was not opened.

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

## The patches

Apply in this order on the fourth set's tree `88e52fb3442d`, after `EV-1.patch` and `EV-1-VITE.patch` (tree `b19985917a81`):

| Patch | Tree after it | sha256 begins |
| --- | --- | --- |
| `EV-2.patch` | `a6b230d13e4e` | `55fe1b389f72` |
| `ABOVE-LEVEL-NEEDS-COURSE-LEVEL.patch` | `4a3db8661871` | `7c72d2d1206e` |

- **`EV-2`** uses EV-1's switch, `LESSON_WORK_ON_TEACHER_SCREENS`. It replaces `EV-1C`: CCMR is included.
- **The rule** has no switch of its own: the owner said yes on 27 December (Q605). Only the levels behind EV-1's switch ask it.
- **One meeting point.** `EV-1` and `ON-TRACK-NOTHING-DONE-5` change the same import line of the Students screen. After `EV-1`, use `ON-TRACK-NOTHING-DONE-5-AFTER-EV.patch` instead ([the small patches](2026-12-27-administrator-small-patches.md)).

### The limits you set

| Limit | Result |
| --- | --- |
| Off: byte for byte | Yes. 776 built files are the same as the fourth set's; the other 5 differ only by the time and commit stamped in every build |
| The shared reader | `masteryEngine.js` and `functions/` are not touched |
| Grades, stored weeks, what a student is given | Nothing changes. The "My Math Path" line in the panel still shows the Path's own reading, "Not enough work yet" for all 238 |
| New reads per student | None |
| First load, off | No byte |
| First load, on (compressed) | A student's Home: 654,694 bytes, 32 more than off (17 are EV-1's, 15 EV-2's). A teacher's Home: 767,439, 232 more. The file that works the levels out is fetched only when a screen that shows them opens |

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

### Where the rule lives, and who reads it today

I put the rule on the teachers' levels only, not inside `deriveInstructionalBand`. That function also decides a student's week in My Math Path: "Above Level" gets an extension session in place of a review session. Changing it there would change what students are given.

`deriveInstructionalBand` is called in one place, `buildStudentLearningProfile` (`src/platform/profile/studentLearningProfile.js`). Everything that calls that:

| Caller | What it is for | Does the new rule reach it? |
| --- | --- | --- |
| `mastery/lessonEvidenceProfiles.js` | Teachers' levels with EV-1 on | **Yes, the only one** |
| `teacher/useTeacherLearningPaths.js`, `useTeacherAnalytics.js`, `StudentsRoster.jsx` | Teachers' levels today; with EV-2 on, only the panel's "My Math Path" line and the levels themselves if the file that works them out cannot be fetched | No |
| `App.jsx` | The signed-in student's profile, for adapting an assignment | No |
| `MyMathPathApp.jsx` | The student's plan for the week | No |
| `path/weeklyPathPlan.js`, `WeeklyPathExplainer.jsx` | The plan, and its explanation | No |
| `simulatedLearner.js`, `adaptivePreview.js`, `parentSummaryGenerator.js` | Simulator, preview and demo, on made-up students | No |
| **Server:** `functions/lib/weeklyPathServerPlan.js` | The week's plan made on the server | No. It passes no answers, so its level is always "Not enough work yet" and no rule on levels could change it |

**Worth knowing:** in My Math Path itself a student with a few hard answers right can still count as "Above Level". That is as today. If the owner wants the rule there too, it changes students' weeks and is a separate question.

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

- New tests: 7 for EV-2, 5 for the rule. The switch ledger is complete.
- The full platform run, on both level patches and the five small ones together: 24,981 tests, 24,978 pass, 2 skipped, 1 fail. The failure was a fault of `EV-2`: the groups code read a field that only the lesson reader adds. It is fixed in the patch, and the test was not touched. After the fix I ran 316 tests around it, all passing, and the count above again, still 0. The full run was not repeated: one code file, `instructionalGroups.js`, changed after it.
- Not run: the emulator suites.
