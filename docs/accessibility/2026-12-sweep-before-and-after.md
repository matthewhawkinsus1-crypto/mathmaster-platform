# Accessibility sweep: before and after

Before: 2026-12-10 at `03cf4b9f`. After: 2026-12-10 at `188ca25f` (every fix committed, the owner-approved ones included; the lead branch merged in at
`c3d53962`), a fresh full run. Earlier "After" runs at `288d78eb` and `7366e4c7` are replaced by it.

|  | Before: places / sightings | After: places / sightings |
| --- | --- | --- |
| Scenes read | 172 of 172 | 172 of 172 |
| WCAG (axe) | 1 / 2 | 0 / 0 |
| Keyboard (Tab walk) | 74 / 174 | 1 / 1 |
| Advice | 75 / 216 | 9 / 34 |

## WCAG rules

| Rule | Before (places) | After (places) | Change |
| --- | --- | --- | --- |
| `color-contrast` | 1 | 0 | -1 (the owner's yes) |

## Keyboard rules

| Rule | Before (places) | After (places) | Change |
| --- | --- | --- | --- |
| `mm-focus-obscured` | 74 | 1 | -73 |

## Advice

| Rule | Before (places) | After (places) | Change |
| --- | --- | --- | --- |
| `aria-allowed-role` | 3 | 3 | same (needs a tag change a CI check depends on) |
| `empty-table-header` | 9 | 0 | -9 |
| `heading-order` | 14 | 0 | -14 |
| `landmark-complementary-is-top-level` | 2 | 0 | -2 |
| `landmark-main-is-top-level` | 1 | 0 | -1 (the keyboard-sweep test page's own wrapper, now excluded by name) |
| `landmark-no-duplicate-banner` | 3 | 0 | -3 |
| `landmark-no-duplicate-main` | 1 | 0 | -1 (the same test page) |
| `landmark-unique` | 3 | 0 | -3 (one the test page's; two fixed) |
| `page-has-heading-one` | 34 | 1 | -33 (left: the student's Assignments, completed section, on a phone) |
| `region` | 5 | 5 | same (needs a new wrapper element) |

## New in the second run (WCAG and keyboard)

Nothing new.


## Keyboard and screen-reader checks after the fixes

Run on 2026-12-10 in Chromium. 28 checks: 27 pass, 0 fail, 1 recorded for a person to judge, 0 could not run.

No screen reader was used. "Given to a screen reader" means Chromium's accessibility tree.

| Check | WCAG | What was done | Result | What happened |
| --- | --- | --- | --- | --- |
| K1 | 2.1.1 | every control of the sign-in screen is reached by Tab, in reading order | pass | I'm a student → I'm a teacher → Continue with Google → input → PIN → Show → on → Sign in → First time here? |
| K1 | 1.3.1 / 3.3.2 | the Student ID and PIN boxes are named for a screen reader | pass | - textbox "Student ID":; - textbox "PIN": |
| K1 | 2.1.1 | sign in with the keyboard only: Tab to Student ID, type, Tab, type the PIN, Enter | pass | Enter submitted the form: the sign-in call was made (the harness has no sign-in server, and the app announced that in an alert) |
| K1 | 3.3.1 | a failed sign-in is announced (an alert region) | pass | alert: "⚠️ The teacher harness has no fake for the callable "studentSignIn" (functions/unimplemented). Add o" |
| K2 | 2.4.1 | student: the first Tab stop is a "skip to main content" link, and the next Tab after it is inside the main content | pass | first stop "Skip to main content"; after the link, Tab lands on "Continue" (in main) |
| K2 | 2.4.1 | teacher, classic view: the first Tab stop is a "skip to main content" link, and the next Tab after it is inside the main content | pass | first stop "Skip to main content"; after the link, Tab lands on "All classes ▾" (in main) |
| K2 | 2.4.1 | teacher, new view: the first Tab stop is a "skip to main content" link, and the next Tab after it is inside the main content | pass | first stop "Skip to main content"; after the link, Tab lands on "Algebra I — Period 1 7:00 AM" (in main) |
| K3 | 2.1.1 / 2.4.2 / 2.4.3 | a student moves between pages by keyboard; each page has its own title; the current page is marked; focus is not dropped | pass | Assignments: 4 Tab(s), Enter; title "Assignments – MathMaster"; aria-current on "Assignments"; focus on "My Assignments" \|\| Grades: 11 Tab(s), Enter; title "Grades – MathMaster"; aria-current on "Grades"; focus on "My Grades" \|\| My Math Path: 17 Tab(s), Enter; title "My Math Path – MathMaster"; aria-current on "My Math Path"; focus on "My Math Path" |
| K4 | 2.1.1 / 4.1.2 | the math answer box is reached by Tab and has a name | pass | 23 Tab(s); named "Slope" |
| K4 | 2.1.1 | type an answer and press Submit with the keyboard | pass | typed -4, 8 Tab(s) to "Submit — uses 1 of 3 tries", Enter |
| K4 | 4.1.3 | the result is announced without moving focus (a live region changed) | pass | status: "Not quite. You have 3 tries left.Focus on: Slope.See a similar problem worked" |
| K4 | 2.4.3 | focus is not lost when the answer is checked | pass | focus on "Submit — uses 1 of 3 tries" (button) |
| K5 | 2.1.2 / 2.4.3 / 4.1.2 | teacher, classic view: Find: named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus | pass | name "Find a student, class, assignment or sta"; aria-modal=true; focus on open: inside; 25 Tabs: stay inside; 25 Shift+Tabs: stay inside; Escape: closes; focus after closing: back on the opener |
| K5 | 2.1.2 / 2.4.3 / 4.1.2 | teacher, new view: Find: named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus | pass | name "Find a student, class, assignment or sta"; aria-modal=true; focus on open: inside; 25 Tabs: stay inside; 25 Shift+Tabs: stay inside; Escape: closes; focus after closing: back on the opener |
| K5 | 2.1.1 / 2.4.3 | teacher, new view: the account menu opens with Enter, Tab enters it, Escape closes it and returns focus to its button | pass | opened true; first item "Classic view"; after Escape open=false, focus back on the button=true |
| K5 | 2.4.3 / 2.4.11 | teacher, new view: the account menu closes when Tab leaves it | pass | 3 Tab(s) to leave the menu; menu still open=false; focus now on "Algebra I — Period 1 7:01 AM" |
| K5 | 2.1.2 / 2.4.3 / 4.1.2 | teacher, classic view: a student's drawer: named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus | pass | name "Learning profile for Adler, Parker"; aria-modal=true; focus on open: inside; 25 Tabs: stay inside; 25 Shift+Tabs: stay inside; Escape: closes; focus after closing: back on the opener |
| K5 | 2.1.2 / 2.4.3 / 4.1.2 | student: Work View (the full-screen view of a graph question): named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus | pass | name "Question Work View"; aria-modal=true; focus on open: inside; 25 Tabs: stay inside; 25 Shift+Tabs: stay inside; Escape: closes; focus after closing: back on the opener |
| K5 | 2.1.2 / 2.4.3 / 4.1.2 | student: the Scratchpad: named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus | pass | name "Full-screen scratchpad"; aria-modal=true; focus on open: inside; 25 Tabs: stay inside; 25 Shift+Tabs: stay inside; Escape: closes; focus after closing: back on the opener |
| K6 | 1.1.1 | math boxes are named for a screen reader (12 question types read) | pass | 9 box(es), 0 unnamed. stepAlgebra2: 0 math box(es); raw LaTeX in the tree: 0 \| graphing2: 0 math box(es); raw LaTeX in the tree: 0 \| intervalNumberLine: 2 math box(es), e.g. "Exact endpoint value"; raw LaTeX in the tree: 0 \| matrixLab: 0 math box(es); raw LaTeX in the tree: 0 \| linearTableWorkbench: 0 math box(es); raw LaTeX in the tree: 0 \| polynomialWorkshop: 0 math box(es); raw LaTeX in the tree: 0 \| radicalWorkshop: 0 math box(es); raw LaTeX in the tree: 0 \| systemsWorkspace: 0 math box(es); raw LaTeX in the tree: 0 \| fraction:legacy: 1 math box(es), e.g. "Fraction answer"; raw LaTeX in the tree: 0 \| multiAnswer:legacy: 2 math box(es), e.g. "Domain"; raw LaTeX in the tree: 0 \| functionGraph:legacy: 0 math box(es); raw LaTeX in the tree: 0 \| graphAnalysis:legacy: 4 math box(es), e.g. "Domain in interval notation"; raw LaTeX in the tree: 0 |
| K6 | 1.1.1 | displayed mathematics reaches the accessibility tree as words, not as LaTeX source | pass | 0 piece(s) of raw LaTeX found in 12 question types |
| K7 | 1.1.1 | every graph or diagram a question draws has a name or a description in the accessibility tree | pass | 11 graph(s), 0 with no text. graphing2: 1 graph(s), role application, name "Coordinate plane for constructing your line. Click", description 55 characters, keyboard-focusable \| functionGraph:legacy: 1 graph(s), role application, name "Coordinate plane", description 162 characters, keyboard-focusable \| graphAnalysis:legacy: 1 graph(s), role application, name "Coordinate plane", description 225 characters, keyboard-focusable \| graphing:legacy: 1 graph(s), role img, name "Graphing question", description 119 characters \| intervalNumberLine: 1 graph(s), role application, name "Number line from −8 to 8", description 356 characters, keyboard-focusable \| numberLine:legacy: 0 graph(s) \| systemsWorkspace: 1 graph(s), role img, name "Graph of a line and a parabola", description 120 characters \| transformationsLab: 1 graph(s), role application, name "Source graph and transformed-point plotting grid. ", description 147 characters, keyboard-focusable \| parabolaGeometryLab: 1 graph(s), role img, name "Coordinate plane", description 185 characters \| complexPlaneLab: 1 graph(s), role img, name "Coordinate plane", description 157 characters \| relationMapping: 1 graph(s), role group, name "Mapping diagram", description 0 characters \| graphStory:legacy: 1 graph(s), role img, name "Graph to interpret", description 116 characters |
| K8 | 2.2.1 | secure test: what the start screen says about time, and any clock on a question | note | start screen: "Your timer started when you first pressed Start and has kept running: about 38 minutes are left". Clocks on the question: no role "Time left 37:59. Hide the timer" aria-live=null |
| K8 | 2.2.2 | secure test: the countdown can be hidden and shown again from the keyboard | pass | the clock button read "37:59", then "Show timer" after Enter; its name for a screen reader: "Time left 37:59. Hide the timer" |
| K8 | 4.1.3 | a running clock does not announce every second | pass | 1 clock(s), none inside a live region |
| K9 | 4.1.2 | the math keypad is a named toolbar and every key has a name | pass | 12 key(s), 0 unnamed; e.g. "Insert pi", "Insert e", "Insert logarithm with a base", "Insert square root", "Insert nth root", "Insert square exponent" |
| K9 | 2.1.1 | the keypad works from the keyboard: Tab enters it, an arrow key moves, Enter types the key into the math box and gives the box its focus back | pass | in the toolbar after 2 Tab(s)=true; pressed "Insert e"; box went from "" to "e"; focus back in the box=true |
| K9 | 2.1.2 | the keypad is one Tab stop and not a trap | pass | one Tab after entering the keypad left it |
