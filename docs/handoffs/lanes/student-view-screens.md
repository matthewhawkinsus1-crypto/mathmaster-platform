# Lane: the new student view's screens (slices 3 and 4)

Branch `claude/lane-student-view-screens`, from `main` `c874fbe1d87f`. Everything is behind `NEW_STUDENT_VIEW`, off.

| Slice | What | State |
| --- | --- | --- |
| 3 | Assignments list, assignment page | Gated; with audit seven. Notes: `slice-patches/SV-3-delivery.md` |
| 4 | Home | Patches cut; full suite still running. Notes: `slice-patches/SV-4-delivery.md` |

## Settled by the integrator (22 December)

- The frame lane owns the hidden-grade choice and passes it in; grades show until then.
- The Late Pass reads are made when Assignments opens, and on Home only after it has painted.
- "Ask my teacher" is left off when no question is open.

## Questions still open (built the recommended way)

1. The mock-up says missing work "counts as 0 until it is done". MathMaster's own number leaves missing work out, so today's true words are kept: "N missing — your Classroom grade may be lower".
2. Rewards and Recommended skills are not on the new Home; the design puts them in Rewards and My Path.
3. A "Can reopen" row with no pass in hand still shows, and says the student does not have one right now.

4. The design (phone Home) puts "Hide" beside the grade. The frame lane's button is on Grades only. Home already draws one when it is handed the toggle; recommended: hand it over once slice 2b is in.

## Owed after the frame lane's slice 2b

Read the hidden-grade choice from its `useGradesHidden(studentId)`, one line in each of the three screens, in place of `next.gradesHidden`. Not done now: that file is not on main or under these patches. Slice 2b also mounts a screen in `src/app/lazyScreens.js`, so the two mounts clash there and in its ledger record; both are needed.

## Polish notes

Raised only, not fixed. "New view" means with `NEW_STUDENT_VIEW` on.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Any student screen while a Warm-Up opens: the "Warm-Up is active" pop-up | "9m remains", even when the student's plan hides countdowns | An accommodation is kept on the page and broken by the pop-up; "9m remains" is also clipped wording | Students with that accommodation |
| New view, phone, any screen with a pop-up | The pop-up slides under the blue name bar, so its title and close button are hidden | The message cannot be read or closed | Phone students (known, slice 1c) |
| New view, laptop, any screen | The page title bar sits above the blue name bar: two header bars | Two headers for one page | Every student (known, slice 1c) |
| New view, left rail, with large text or high contrast | "Assignments" is wider than its box | Text spills out of a control | Students with those accommodations |
| New view, small phone, 200% text: bottom bar | "My Path" drops to a second row alone, and the bar covers about a fifth of the page | Uneven, and it takes the reading space | Students who enlarge text |
| Any page with high contrast in dark mode, outside these new screens | Buttons have black edges on a dark page (`src/App.css`, the high contrast button rule) | The help meant to show the edge hides it | Students with that accommodation |
| Recovery pop-up, Home | "They are listed on Home", shown while on Home | It points to where the student already is | Students with a Recovery |
| Home, grade warning | "your Classroom grade may be lower" beside a number named "Projected · TEAMS" | Two names for where the school's grade lives | Students in TEAMS classes with missing work |
| Home and Assignments | "DOL Recovery Check" in a title beside "Exit ticket Recovery" in the text (harness data) | Two words for one thing, if teachers' titles say DOL | Students |
| Home, foot of the page | "Build dev" (a build number when deployed) | Developer text on a student's page | Every student |
| Home, due lines | "Due: Dec 21, 2026, 11:59 PM" in one place, "Fri, Dec 18, 11:59 PM" in another | Two date styles on one screen | Every student |
