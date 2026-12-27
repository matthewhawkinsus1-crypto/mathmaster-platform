# Lane: Teacher settings, step 5: what a Late Pass does

Branch `claude/lane-teacher-settings-step-1`, on top of step 4. The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, S9 to S11. The owner's yes to build it: Q581 to Q583 (T9 to T11), 26 December 2026. **It ships switched off. Turning it on is its own question, and it can change grades.**

## What it does

A class's teacher chooses, under the class's other Late Pass settings:

| Choice | Today | Others |
| --- | --- | --- |
| What a pass does | Reopens closed work | Full credit on late work still open; both |
| How long | 24 hours | 48, 72 |
| Which sections | Classwork and Practice | One of them |

**Never a Warm-Up, an exit ticket or a Test** (T11), whatever is stored.

| Part | File |
| --- | --- |
| The switch, `LATE_PASS_CHOICES`, off | `functions/shared/teachingSettingsSwitch.mjs` |
| The choices | `functions/shared/latePassChoices.mjs` |
| The decision, the use, saving a choice | `functions/shared/latePassStore.mjs` |
| What the pass leaves on the student's record | `latePassMarkerFor` in `studentAssignmentOverrides.mjs` |
| A section the pass did not open stays closed | `cutoffForSection` in `sectionDeadline.mjs`, `studentAssignmentView` for the screen |
| The teacher's choices, loaded only while the switch is on | `src/components/rewards/LatePassChoices.jsx` |

## What it decides

- **It reaches the next pass a student uses**, on any lesson, like the class's other Late Pass settings today. A pass already used does not change. The hours and sections are not copied onto lessons.
- **Full credit needs a lesson that takes late points** (step 4, so a lesson given after it). On any other open lesson the pass is refused and not spent: there is nothing to give back.
- **A pass is full credit in its sections.** Late points on answers already given come off, and nothing done before it ends loses any. After that, days count from the end of the pass.
- **A reopened lesson too.** A closed lesson whose answers were right but late can take a pass, for its points.
- **A second pass on the same lesson never takes away what the first gave.** Each section keeps the best date any pass gave it, whichever section each pass was for.
- **An excused student keeps their pass** on work still open: "Your teacher excused you from this, so you do not need a pass." On closed work, an excused student can spend one for nothing, as on main today; that is not changed here.
- **It never moves a close earlier**, and one section left out keeps its own close and its own late points.
- **An undo gives the pass back** and leaves the points where they are, as an undo leaves the work today.
- **Skills, and a class that chose nothing:** unchanged.

## Order of release, and one way only

The server first, then the site. Do not turn it off while a pass used under a choice is running. **`LATE_POINTS` and this go on together** (the integrator, 27 December; a test holds that the first is never on alone). With `LATE_POINTS` alone, an answer already marked late would keep its late points after a pass, while the settings page says a pass never costs points.

## Not built

The most a passed answer can earn (S12), passes for each marking period (S13) and a class-wide answer for make-ups (S14). They are in the plan, but no question named them. The words on Home still speak only of closed work.
