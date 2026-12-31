# Every switch that is off, and what each one needs

31 December 2026, read on main `06614a7ee2e2`. For the integrator and the owner. **Nothing here turns anything on.** No live site or live setting was opened. Nothing was tried with a switch on for this page, except builds to measure page loading.

## The short answer

- **Ready for a yes (list A): 13.** Two of them have a patch that fits main today: moving examples and Classwork notes. The other eleven each need a small patch cut and audited first: the switch line, and the tests that hold it off.
- **Need one named thing first (list B): 10 entries.**
- **Not ready, or off on purpose (list C): 11 entries.**
- **Already in pull request 1041:** two, which go on with its release.
- **Settings in the database, not in code: 9.** Whether each is on now is only known by looking at the live settings.

**How to put them on.** Every row in A, B and C is a line in the code: a merge, then a release. To go back, set the line to `false` and release again. Any line under `functions/` makes the release tool send the functions too, about two and a half hours. So one release that carries all of the chosen ones costs about the same as a release for one.

**Time.** No switch may change from Tuesday 5 to Friday 8 January (Q102). So a switch goes on by Monday 4 January, or after Friday 8 January.

**Page loading** is what a person downloads first, compressed, in KB: sign-in / student Home / teacher Home. Measured here on main, each switch by itself. "0" is under 0.1 KB. All of them fit the budget.

## Already on its way: pull request 1041

| Switch | What changes | Loading | Way back |
| --- | --- | --- | --- |
| `readDistrictSettings` (server) and `OWN_SETTINGS` (site) | Nothing to see for today's district. Each district's own settings are read from its own place. | 1 or 2 bytes | the two lines back, and a release |

Its own page is `SETTINGS-TWO-RELEASE-PROMPT.md`. It still needs the settings copy to say "Nothing differs", and the owner's yes for the release.

## List A: could go on in the next release with his yes

"Before" means better on before students return. "After" means safer after a class day.

| # | Switch | What a person sees | Who | Loading | When |
| --- | --- | --- | --- | --- | --- |
| A1 | `MOVING_EXPLANATIONS` | Each step of a worked example moves: a term lands on both sides, a line is drawn. | Students, on 83 of 1,664 lesson questions, none in Algebra II | 0 | Before |
| A2 | `CLASSWORK_NOTES` | A teacher may open Classwork with fill-in-the-word notes. Off on every lesson until its teacher ticks it. Never graded. | Teachers who choose it, and their students | 0 / +1.7 / +1.7 | Before |
| A3 | `LESSON_LINK_CHECK` | A new lesson with a web address in it cannot be created until the teacher presses Keep or Remove on each address. | All teachers | 0 | Before |
| A4 | `AUTHORING_CARDS` | A longer text to copy into an outside AI. The built-in AI reads the same text, so it should write each kind of question better. | Teachers who build with AI | 0 | Before |
| A5 | `TEACHING_SETTINGS` | A teacher chooses what a new lesson starts with: due date, last late day, sections, question count, Warm-Up and exit ticket minutes. | All teachers | 0 / +1.0 / +1.3 | Before |
| A6 | `YOUR_SCHOOL` | A first tab in Administration: time zone, marking period, bells, counts, and what is missing. Reads only. | The main administrator only | +0.2 / +0.3 / +0.5, for everybody | Either |
| A7 | `FOLD_LOOK_ALIKE_CHARACTERS` | A pasted character that only looks like a minus or a letter is graded as the plain one. No checked-in answer key changes. | Students | 0 | Before |
| A8 | `useToolRule` (blank answers on a Test) | A tool nobody touched on a Test or Retest reads "no answer yet" and "left blank", not answered and wrong. No score changes, and it no longer counts against the skill. | Students and teachers | server only | Before, with no Test open |
| A9 | `RECORD_RIGHT_BY_DOK` | Nothing. The server starts to count right answers at each level of difficulty. B1 needs this. | Nobody sees it | 0 | Before: answers given earlier are not counted |
| A10 | `recordScheduledRuns` | Nothing on a screen. One small record for each run of a nightly or timed job, kept 14 days, so a missed job can be found. | The operator | server only | Before |
| A11 | `recommendations` (Test item analysis) | On a released Test, a teacher sees for each question how many answered and how many were right. No student is named. | All teachers with a released Test | none (from its note) | Either |
| A12 | `LATE_PASS_FINISH` | "End my Late Pass" in My Rewards. The work closes, the score stays, the pass is spent and the grade goes back. | Students using a Late Pass | 0 | After |
| A13 | `HELD_RESULTS_WAIT` | Answers on a Quiz or Test the teacher still holds do not show in skills or My Math Path until the release. Then they count. | Students and teachers | 0 / +0.7 / +0.8 | Before: answers given earlier keep showing |

**What to know before each yes**

- **A1, A2:** the owner said yes to having both on at launch (Q747, Q748); their release is a separate yes. The patch is ready: `slice-patches/moving-notes-launch/not-applied/BOTH-ON.patch` on `claude/lane-demo-district-rehearsal`. It fits main today; it has not been tested there. **They were placed after the launch line's fourth step.** Going sooner means going without his simpler wording (Q749), which is not on main, without "Watch it" (Q765), and without the 34 new examples (Q884), which wait for an audit, his yes and a Spanish read. The teacher also cannot yet see who filled in the notes.
- **A3:** merged off on Q341. It also stops a teacher's own pasted links. None of the 63 lesson files here has one.
- **A4:** a longer text costs a little more for each built-in AI request. I found no record of a real AI answer made with it.
- **A5:** built on Q562. The functions must go out before the site. I found no walk of it on main with the switch on.
- **A6:** built on Q343, merged on Q406. Everybody downloads a little more for one person's page. That is a reason to wait, or to make it lighter first.
- **A8:** no question number found for turning it on.
- **A10:** no readiness line, alert or daily check is built yet. An operator runs a report by hand.
- **A11:** it is a feature of the district, off for every district. The district's profile and the site's copy must change together.
- **A12:** two things could not be tried on the emulators: the grade job waking, and the call to Google Classroom. So look at one real case on a class day.
- **A13:** agreed on Q482. Its note asks for two things. The rules, index and function were in R8's code, so they should be live. **A release seen to run the new function is the other, and I found no record of it.** If the lead wants that seen first, A13 belongs in list B.

**My order if only some go:** A9 first, because every day without it is lost. Then A8, A10, A3, A7 and A4, which cost nothing in loading and are small. Then A1 with A2, and A5. A13 when its function has been seen to run. A12 after a class day. A6 last.

## List B: needs one named thing first

| # | Switch | What a person sees | Who | What it needs | Loading |
| --- | --- | --- | --- | --- | --- |
| B1 | `MASTERED_NEEDS_HARDER_RIGHT` | "Mastered" needs a harder question right. An assignment average alone shows Secure at most. Some skills can drop to Secure that day. No grade changes. | Students and teachers | A9 on, and the count of skills that would drop, run by the owner. The rule itself is his (Q165, Q167). Best on before new work builds up. | 0 / +0.3 / +0.2, with A9 |
| B2 | `LIVE_CHALLENGE_CAREFUL_CLOCK`, `_PACE`, `_FAIR_GUESSING` | Each question gets the time it needs. The teacher picks a pace. A wrong guess costs less. | Live Challenge games | His yes is given (Q761, with Q760, Q762, Q763). **The patch is cut for the launch line and does not fit main.** It needs a cut on main, or that step. Site and server together, with no game running; then every open page needs one reload. | 0 / +0.1 / 0 |
| B3 | `NEW_STUDENT_VIEW` | The new full-screen student view, only on a device where it was asked for. | Chosen devices first (Q741) | Groups 5 to 9 merged. They are built, on the launch list. | not measured on main |
| B4 | `PASTED_LIST_ROSTERING` | "Paste a list…" to make many student accounts. | The main administrator | The five patches of draft pull request 885 (fixes and the name warning, Q137). They are not on main. Real students also wait for the set-up code work (Q670). | 0 |
| B5 | `PLANE_SPACE`, with `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` | A tool to build and turn planes in space. Never in a Test (Q211). | Students given such a question | A lesson that uses it: I found none. The graded-check patch (Q766, Q767) and its automatic check (Q775) are on the launch line. | 0 / +0.4 / +0.4 |
| B6 | `CALCULATOR_TECHNIQUES` | Questions that coach a calculator routine step by step. | Algebra I | A teacher brings in the ten-question set, after its standard A.5A is checked against the state's text. A half-done routine is not kept when a student leaves. | 0 / +1.0 / +1.0 |
| B7 | `PATH_DATA_DISPLAYS`, `PLACE_A_POINT` | Tables, plots and drawn pictures in My Math Path questions; placing a point. Grades 6 to 8. | Students in those grades | A question bank release that carries the waiting questions, with new Test numbers if it changes a Test. | not measured |
| B8 | `PATH_ACTIVE_TIME_SWITCHES.record` | Minutes worked on My Math Path. | Pilot classes | The first pilot release, which carries its patch and the family words (Q831, Q886). | server only |
| B9 | `LESSON_RULES` | Nothing yet. The server would write a class's rules onto each lesson given. | Nobody yet | Teacher settings steps 4 and 5, which let a teacher choose a rule. Its rules part must have been live some days. | server only |
| B10 | `TEACHER_GUIDES` | A "?" with short guides, in the new teacher view. | Teachers | The owner's own check of the ten guides against the real screens (AI-6). None has a check date. | not measured |

## List C: not ready, or off on purpose

| Switch | Why it stays off |
| --- | --- |
| `refuseInactiveDistrict` | Refuses sign-in for a district that is not active. For another district only. Not planned for January. |
| `OUTSIDE_ID_SWITCHES.lookup`, `SCHOOL_SWITCHES.records` | Outside id numbers, and records of schools. Nothing uses them yet. Not planned for January. |
| `ROLE_SWITCHES.issueRoleClaims` | Gives sign-ins a role label. No names are set, and no plan places it. |
| `SEAL_TEACHER_TOKENS` | Locks stored Google permissions with a key. The key does not exist, and stored records must be locked again. |
| `ANTHROPIC_KEY_BOUND`, with the setting `aiProvider` | The built-in AI's move to one company. Needs the key, a proven real answer and his own yes. |
| `HONORS_AI_BUILDER_ON`, with the setting `honorsAiBuilder` | Off on purpose until that move (AI-12). |
| `aiLessonImport` | A draft lesson from an uploaded one. Needs its screen, a budget and the AI move. |
| `studentGoals`, with `studentGoalOwnWords` | Student goals (Q48). Its screens are not on main; they are on the launch list. |
| `LIVE_CHALLENGE_HOST_EFFECTS` | Round sounds on the teacher's computer. Off by the owner's choice of sounds (Q157). |
| `YEAR_AVERAGE_ROUNDED` | Not a feature. A guess about how TEAMS rounds, to be confirmed. |
| `FAMILY_MESSAGE_CREATOR_READY` | Not a feature. It says a message tool is not finished. |

Some switches people speak of are not on main at all, so they cannot be turned on from it: the pilot report, days-opened records, "Watch it", Grab the Graph, graded notes, new courses, the AI part of teacher settings, and the district's own screens.

## Settings in the database

These need no release. They can be turned on or off in minutes, by the main administrator or in the console. **I cannot see how they stand.**

| Setting | What it does | Before it goes on |
| --- | --- | --- |
| `districtTenancy.enforced` | The rules keep districts apart. | On since 29 December (Q680), by the record. |
| `studentDataCapture`: assignment answers, My Math Path answers | Keeps every answer, not only the latest. | The pilot pages say when. |
| `liveChallengeEvidence.lineGraph` | Graph the Line counts toward skills. | Stay off: by its own note it is not ready to count as evidence. |
| `crashReporting.mode` | Records a page error. Choices: off, by family, by question. | His choice. |
| `assignmentReadScope.studentListScoped`, then `studentGetScoped` | Students can read only their own classes' lessons. | Look up the first (he has been asked before). The second only after the first. |
| `assignmentOverrideStorage.sharedRetired` | Stops the old shared copy of per-student settings. | A full class day on the new site, and a full copy with no failures. |
| `liveChallengeServerSweep` | The server ends a round nobody ended. | On unless turned off. |
| `aiKillSwitch` | Pauses all AI. | On only in an emergency. |

`aiProvider` and `honorsAiBuilder` are with their code switches in list C.

## How this was made

Read from the switch files, the switch page (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`), the switch ledger's notes, the January order page and the owner's decisions. Loading was measured with `scripts/first-load-exact.mjs`, one build for each switch, to the nearest 0.1 KB. A3, A4, A5, A6, A7, A9, A12 and A13 were also built together: +0.2 / +1.9 / +2.7.
