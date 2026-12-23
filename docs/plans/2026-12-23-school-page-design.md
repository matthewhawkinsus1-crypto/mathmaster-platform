# A page for the school and the district (polish row 425)

**Status:** design for the owner, 2026-12-23. Nothing is built. Every name here is made up: Bluebonnet Ridge High School is the demo school.

**The problem.** Administration has no page that says which school this is. Its name, time zone, bell times, marking periods and number of periods are in code or spread over other screens. A new school looks for them first.

**The idea.** One read-only page, **"Your school"**, at the front of Administration. It answers "is MathMaster set up right for us?" It shows facts and counts. It never shows a person's work.

**What is already decided.** The owner approved the district administrator's screens and the school administrators' design on 18 December. This page adds to them. It changes one answer: a school administrator was to see only the restroom pass (O-S2). That is question 1.

## Who opens it, and what each sees first

| Who | Sees first | Then |
| --- | --- | --- |
| **Today's administrator** | "Bluebonnet Ridge High School", time zone, today's bell schedule, the current marking period and its dates, periods in a day | Counts of classes, teachers and students. A line for anything missing, such as "2 classes have no teacher". Links to the screens that change each fact |
| **School administrator** (role approved, not built) | The same page for their own school only | Counts only. No links to change anything |
| **District administrator** (role approved, not on) | A list of their own district's schools, one row each: name, classes, teachers, students, anything missing | One school's page |
| **Visiting instructional coordinator from another district** | The demo school's page, marked "Demo school: made-up people" | The demo's classes and lessons. Never a real school |

## What it must never show

- **A student's name, ID, grade or work, to anyone.** People at the school who may see names use the screens that show them today.
- **Anything from another district.** The server decides from the person's sign-in. The page never sends a district or school for the server to trust.
- **A ranking of teachers or schools.** Schools are listed by name, with no scores.
- **A guess.** A fact nobody has recorded reads "Not set yet".

**One conflict to know about.** The approved Accounts tab lets a district administrator see their own district's students by name. That person is outside the school. This page does not change that approval: see question 2.

## What it reuses

- **Administration, Classes:** its list already holds what the counts need for today's administrator.
- **Bell schedule and marking period settings:** the same saved settings, shown read-only, with a link to each editor.
- **The district profile:** time zone and periods in a day.
- **The school records and `listDistrictSchools`:** the records' code is on main but off, and the function is approved but not built. Both are for later slices.
- **The demo school:** `npm run demo:school`, which runs in the browser with invented people.

## Three questions for the owner

1. **May a school administrator open this page for their own school, besides the restroom pass?** Recommendation: **yes, facts and counts only.** It is the first thing they will look for, and it shows no student.
2. **Should this page show counts only, even to a district administrator?** Recommendation: **yes, and leave the approved Accounts tab as it is.** If "no student names outside the school" should cover Accounts too, that is a separate change to an approved design.
3. **Should a visiting coordinator only ever see the demo school?** Recommendation: **yes.** No visitor sign-in to a real school, even read-only.

## First slice, behind a switch that is off

**"Your school" for today's administrator, and in the demo school.** Read-only, loaded only when opened, using data that administrator can already read. No new server function, rule, sign-in role or stored record. With the switch off, the built files stay identical to main's.

**Limits of this slice:**
- There is no school record yet, so a real school's name reads "Not set yet". The demo supplies its own.
- Bell times and marking periods are one set for the whole platform today, not one per school. The page is right for one school and must not open to a second district until they are separate.
- The time zone can be shown but not changed: due times use a fixed clock in the code.

**Later, each with its own yes:** school names from the school records; the school administrator's view; the district administrator's list. The last two wait for their roles to be turned on.

**Not checked:** no mock-up is drawn and no size is measured. Both come with the build.
