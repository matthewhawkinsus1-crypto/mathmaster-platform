# Design: the student's app reads the teacher's My Math Path settings

**A design, not a patch.** It changes `src/App.jsx`, so nothing is cut until the integrator says so. Students and teachers will both see changes, so it also needs the owner's yes. The fault itself is in [the finding](teacher-path-settings-not-read.md).

**It works in a trial.** On `main` `5e709c6d2`, in a scratch copy that was then thrown away, one added call was enough. A class was saved at window 5, with 8.2A hidden and a goal of 6:

| | `main` | Trial |
|---|---|---|
| A new student's week | plans 4, refused, sessions will not start | plans 6, accepted, session 1 opens |
| Current learning | window 1 | window 5 |
| 8.2A | open, and first in the list | closed: "Your teacher has this one closed for now." |
| A student whose week of 4 was stored earlier | keeps 4, starts | keeps 4, starts. The rest of their Path follows the settings |

## What is read, and when

The three documents that `fetchPathSettings` reads already: `settings/classPacing`, `settings/skillOverrides` and `settings/weeklyPathGoals`. No rule changes.

1. **Start the read in the student's branch of the sign-in,** beside the course profiles and the bell schedule.
2. **Wait for it just before the student is let in** (`setUser`). It runs at the same time as four reads already waited for one after another, so it should add little or no time. The time was not measured.
3. **Cost:** three more document reads for each sign-in or reload.

A teacher's change reaches a student at their next sign-in or reload, not at once.

## What a student sees while it loads

Nothing new. They are on the "loading" screen they see today, a little longer only if this read is the slowest. Letting them in first and filling the settings in later is worse: the list would change under them, and a week could be stored from the wrong plan.

## When the read fails

**Today's `fetchPathSettings` hides a failure and uses the defaults. For a student that is not safe.** The server stores a week once, for seven days. A week planned on the defaults could be stored with the wrong skills in it. So:

- `fetchPathSettings` also says whether it worked.
- **The student is always let in.** Home, assignments and open practice work as they do now.
- **The week is not planned or stored until the settings are known.** `MyMathPathApp` already holds the week back in the same way for the student's own exam plan (`ccmrPlanSettled`). The settings join that wait.
- The weekly card then says, for the owner to approve: **"We could not load this week's plan. Try again."** The button reads the settings again.
- The read needs a time limit, so a stalled connection cannot hold the sign-in. 8 seconds is suggested, the wait the exam plan has now.

## Old settings take effect at once

**This is the part for the owner.** A position, a hidden skill or a priority that a teacher saved months ago has done nothing for students. On the day this lands it starts to work.

| Setting | What a student would notice | Which classes |
|---|---|---|
| Class position | A different "current learning", and other skills open or later | Grades 6 to 8. Algebra I and II follow the district calendar, so a saved position does nothing there |
| Skill hidden | It closes | any |
| Skill opened, recommended or made a priority | It opens or moves up | any |
| Weekly goal above the default | The week can be done again | any |
| Weekly goal at or below the default | Nothing: the server already uses it | any |
| Other weekly settings, such as chosen skills or an exam | The next week follows them | any |

Weeks already stored keep their count and skills until they end.

## How the owner can see it first

**A. With today's screens, nothing built.** For each class:

1. **Curriculum Pacing:** "Manual pacing override is active" means a position is saved. Under "Skill overrides" it says how many are active. "Show preview" lists what a new student would be offered once this lands.
2. **Weekly Path:** "Sessions per week" shows the goal.

**B. A read-only report, if there are too many classes to open.** One row for each class that has something saved: goal against the default, saved position, and how many skills are hidden, opened, recommended or made a priority, with the oldest date. It reads the three documents and the class list, no student record, and writes nothing. Overrides carry a date. Positions and goals do not, so their age cannot be shown. **Only the owner runs it on production.** It is cut as a held patch, REPORT-SAVED-PATH-SETTINGS ([table](../../slice-patches/README.md)).

**Recommended:** B, then clear what is stale, then land the cure.

## Tests it must carry

Each has to be red without the change.

1. A student's sign-in reads the three documents and passes them on.
2. Goals of 3, 4, 5 and 6, and an Honors class: each week is stored and its first session starts.
3. The Monday after a raise: a student with last week's stored 4 gets a week of 6.
4. A failed read lets the student in, stores no week, and recovers with "Try again".
5. A stalled read does not hold the sign-in past the limit.
6. The first load does not grow past its budget. `App.jsx` holds the function already, so only a few bytes are expected.

## For the integrator

- Files: `src/App.jsx` (the read and its result) and `src/components/student/MyMathPathApp.jsx` (the week waits, the card's words).
- **If the lockout must end before the rest is ready,** the one-call version from the trial does that. It does not cover a failed read.
- After it lands, the sentence at `PacingControls.jsx:355`, "This is the same answer a student … gets", becomes true for a student with no history.
