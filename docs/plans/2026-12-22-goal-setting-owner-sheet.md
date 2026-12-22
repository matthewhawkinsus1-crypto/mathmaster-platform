# Student goals: what you will see

**For the owner.** The same page to print: [`student-goals-owner-sheet.pdf`](2026-12-22-goal-setting-owner-sheet/student-goals-owner-sheet.pdf). As it stood on
22 December 2026, about 15:00 UTC.

Students pick their own goals; their teacher can use them as evidence. These three screens are built and **all of it is off**. No student or teacher
sees any of it today. The names in the pictures are made up.

| Student, My Progress | Three steps, no typing | Then how it is going |
| --- | --- | --- |
| ![The start](2026-12-22-goal-setting-owner-sheet/1-student-start.png) | ![Picking a skill](2026-12-22-goal-setting-owner-sheet/2-student-pick-a-skill.png) | ![A running goal](2026-12-22-goal-setting-owner-sheet/3-student-goal-running.png) |
| First they are told their teacher can see their goals and may use them. | A skill from their own work, how far, and a plan. It can't be changed for 3 to 4 weeks. | This week's tries, the last day, and, below, how past goals ended. |

| Teacher: "Goals" on the Standards dashboard (top of the page) | The printed copy or PDF |
| --- | --- |
| ![The teacher's page](2026-12-22-goal-setting-owner-sheet/4-teacher-page.png) | ![The printed copy](2026-12-22-goal-setting-owner-sheet/5-printed-copy.png) |
| Only the class's own teacher sees it. Administrators, you included, see only classes they teach. | No students on it unless the teacher picks initials or names, each time. It ends with the one T-TESS line. |

## Students on a printed copy: the rule

> **A copy without students never names a skill that fewer than 3 students chose; a copy with initials or names shows every student's goals and every skill.**

**Its limit:** on a copy without students, counts can still be small ("1 reached their goal"). Someone who knows the class might guess who. The audit is looking at
this; who may see student data is your decision.

**What never appears:** a student's ID, on the page or the copy; grades, percentages, averages, or a rating of anyone.

## What is off, and what turns it on

| Switch | What it does | Today |
| --- | --- | --- |
| Student goals (`studentGoals`, in the district's profile) | The main switch, one per district: both screens and all the server parts | Off |
| District on new records (`stampNewWrites`) | Goals refuse to work until every new record carries its district | Off |
| District on sign-ins (`issueDistrictClaim`) | The same, for each person's sign-in; classes need it too | Off |
| Typed words (`studentGoalOwnWords`) | A student's own sentence on a goal. Separate, and stays off until the data agreement (Q128) | Off |

The main switch is one change but two releases: the server first, then the website. With it off, the website is identical to today's.

## Where it stands

- **On main, off, not deployed:** the goal rules and records, and what happens when accounts are combined (S1, S1b, S1c).
- **Ready to go in, waiting its turn:** a fix, so that a goal can never be "reached" by answering wrong.
- **Built, not on main:** the report (E1) and the student's panel (E2), both accepted by the audit; the teacher's page (E3), with the audit now.

## What waits, and for what

- **Friday 8 January 2027:** E1, E2 and E3 do not go to main before then, and each needs your yes by number.
- **Turning goals on:** your own decision after that, for one district at a time.
- **Not built:** the weekly look-back and teacher replies.
- **Coming to you separately:** should a wrong answer be able to complete Mastered? Today it can, on every mastery screen.
