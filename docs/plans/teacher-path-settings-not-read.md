# A teacher's My Math Path settings never reach the student

**A finding, not a patch.** The cure is in `src/App.jsx`, which is the integrator's. Everything here was seen on screen on `main` `c9734b4b6`, in the real app on the emulator, with made-up people, at 1366 wide. What production holds is not known.

## What goes wrong

**1. Raising the weekly goal locks students out of the graded week.** The teacher sets "Sessions per week" to 5 or 6. A student in that class who has no week stored yet opens My Math Path. The page plans 4. Pressing "Start session 1 of 4" gives: "This skill could not start. This weekly commitment has not been assigned yet." Reloading cannot help, because the page plans 4 again.

| Class | Page plans | Server | Weekly session starts? |
|---|---:|---|---|
| Nothing saved | 4 | accepts 4 | yes |
| Honors, nothing saved | 5 | accepts 5 | yes |
| Goal lowered to 3 | 3, once the server answers | accepts 3 | yes |
| **Goal raised to 5** | 4 | "needs 5 sessions and only 4 could be planned" | **no** |
| **Goal raised to 6** | 4 | "needs 6 sessions and only 4 could be planned" | **no** |
| Goal of 6, and the teacher chooses every session | 4 | accepts 4 | yes, but it is 4, not 6 |
| **Week starts on another day** (no screen sets this) | 4 | "A valid weekly Path weekKey is required." | **no** |

The last two rows came from audit two. They were run against the server's function in the emulator, not on screen.

**2. The Monday after.** A student whose week of 4 was stored before the raise keeps that week, and it works. When the next week is made, they are locked out like the rest. This was driven by moving the student's stored week back seven days, not by moving the clock.

**3. The class position does nothing for the student.** The teacher saved window 5. The student's page still taught window 1 as current.

**4. A skill override does nothing for the student.** The teacher hid 8.2A. It stayed open, first in the student's list and first in their week.

For 3 and 4 the student's page was read before and after a reload, after signing out and in again, and by a classmate on a first visit. It was the same each time.

## Why

`fetchPathSettings` (`src/App.jsx:1704`) reads all three settings. Its only call is at line 2282, inside the branch for a teacher signing in. The student's branch, just below, reads the class, the course profiles and the bell schedule, but not these. The code that uses them for a student is there already (from line 1718), and always gets an empty value.

The server does read the weekly goal (`functions/lib/weeklyPathFreezeInputs.js`), so it and the page disagree.

## What the student's app would have to read

| Setting | Document | Do the rules allow a student to read it? |
|---|---|---|
| Class position | `settings/classPacing` | yes, `firestore.rules:2496`: `allow read: if signedIn()` |
| Skill overrides | `settings/skillOverrides` | yes, the same line |
| Weekly goal | `settings/weeklyPathGoals` | yes, the same line |

So no rule change is needed. **The likely cure is one more call to `fetchPathSettings()` in the student's branch.** It works in a scratch trial. [The design](student-reads-path-settings-design.md) covers loading, a failed read, and old settings. Three things to settle with it:

- It must finish before the student's week is planned, or the page may still offer 4.
- It adds three document reads to a student's sign-in.
- Class positions, hidden skills and priorities that teachers saved long ago would all take effect at once.

**Until it lands:** a class left on the default goal, or set to 3, is not locked out.
