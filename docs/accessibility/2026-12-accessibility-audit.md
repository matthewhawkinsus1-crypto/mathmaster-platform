# MathMaster accessibility audit, December 2026

Written for the owner. Conclusion first; the evidence follows.

## The conclusion

**MathMaster is in much better shape than "nothing measured", and it is not yet ready to hand a district a signed
accessibility statement.** Both halves of that sentence matter.

1. **What a machine can check, MathMaster mostly passes.** Across 172 screen states (every main screen a student or a
   teacher sees, each at a laptop's size and a phone's, each in the light and dark theme: 688 readings), the standard
   automated rule set for WCAG 2.1 A and AA found **one failing item**: two coloured readouts in one math tool, in the
   dark theme only. The owner approved the fix and it is made: the rule set now finds **none**. No button without a name, no picture without a description, no form field without a label, no
   keyboard trap, on any screen.
2. **It was already being measured.** The brief for this work said nothing was written and nothing was measured. That
   was out of date. The repository already had an accessibility check that runs on every change and holds about 85
   screens at zero failures, a keyboard sweep of every question type, contrast, large-text and reflow checks, and a
   long engineering draft of a conformance report. This audit builds on that work and measures what it had not: the
   sign-in screen, the new teacher view, the dark theme under the rule set, and all 47 question types under the rule
   set.
3. **This audit found, and fixed, a second layer of problems that the rule set does not count.** 24 places where a
   screen reader got a poor name or none (15 text fields named only by grey hint text that disappears when you type,
   the sign-in PIN box announced as "PIN Show", 8 table columns with an empty header); six teacher screens whose
   headings skipped a level; and, in the new teacher view, 74 controls that the keyboard could reach but that sat
   hidden under a bar (72 of them on a phone), plus no main heading on a phone. All were fixed without changing how
   anything looks. One of the 74 remains.
4. **What is missing is not more scripts. It is people.** Nobody has used MathMaster with a screen reader. Nobody
   with a disability has tried it. An automated rule set finds perhaps a third to a half of real problems; the rest
   only a person finds. A district's buyer will ask for a report signed by someone, and the honest answer today is a
   draft.

**What to tell a district today:** "We test accessibility automatically on every change against WCAG 2.1 AA, we have
a draft conformance report, and an independent screen-reader review is scheduled for [date]." Do not say "MathMaster
is WCAG 2.1 AA compliant." Nothing measured contradicts it, and nothing yet proves it.

**The three things to do next, in order:**

1. Commission a screen-reader review (about two to four days of a specialist's time for a first pass on the student
   side). It is the one item that turns the draft into a report.
2. Decide the four items under [Needs the owner](#needs-the-owner).
3. ~~Have the lead engineer make room in the teacher's first load.~~ Done on 2026-12-10: the check passes again
   (see [A blocker that is not about accessibility](#a-blocker-that-is-not-about-accessibility), now resolved).

## The numbers

Measured on 2026-12-10 on the district-platform branch, with synthetic students and teachers only. "After" is a fresh
full run at `188ca25f`, with every fix committed (the owner-approved ones included) and the lead branch merged in.

| | Before this audit's fixes | After |
| --- | --- | --- |
| Screen states opened | 172 of 172 | 172 of 172 |
| Readings (state × size × theme) | 688 | 688 |
| WCAG 2.1 A/AA rule failures (places / sightings) | 1 / 2 | 0 / 0 (the dark-theme colour item fixed with the owner's yes) |
| Keyboard problems found by the Tab walk (places / sightings) | 74 / 174 | 1 / 1 (the mastery table on a phone; since fixed with the owner's yes, item 6) |
| Text fields with only a placeholder for a name (on the screens read) | 24 | 0 |
| Advice items, not WCAG failures (places / sightings) | 75 / 216 | 9 / 34 |
| Keyboard and screen-reader task checks passing | 25 of 27 | 27 of 28 (one check was added; the 28th is a note, not a failure) |

"Places" counts a broken thing once per screen. "Sightings" counts it every time a reading saw it (up to four times:
two sizes, two themes).

Where the findings were, before the fixes:

| Whose screens | Screens | States | States with nothing found | WCAG rule failures | Keyboard problems | Advice items |
| --- | --- | --- | --- | --- | --- | --- |
| Student | 11 | 66 | 65 | 1 | 0 | 8 |
| Teacher, classic view | 30 | 73 | 73 | 0 | 0 | 32 |
| Teacher, new view | 9 | 33 | 14 | 0 | 74 | 35 |

The classic teacher view and the student screens were already held at zero by the existing check. The new teacher
view was built this month and had not been through it.

## What passes

Each line is something that was measured and found sound, with the WCAG criterion it answers to.

| What | WCAG | How it was checked | Result |
| --- | --- | --- | --- |
| Every picture, icon and graph has a text alternative | 1.1.1 | Rule set on 172 states; a read of every graphic | 239 icon-only buttons, all named. 29 large graphics, all with a name or description. 0 failures. |
| Math boxes are named; displayed math reaches a screen reader as words | 1.1.1 | 12 question types read through the browser's accessibility tree | 9 math boxes, all named (for example "Slope"). No raw formula code found. |
| Graphs a student works on have a name and a description | 1.1.1 | 12 graph tools read | 11 graphs, all with text; the coordinate plane can be used from the keyboard. |
| Form fields have labels | 1.3.1, 3.3.2 | Rule set | 0 failures in 784 fields (but see "fields named only by a placeholder" below). |
| Text contrast, light theme | 1.4.3 | Rule set | 0 failures. |
| Everything works from the keyboard | 2.1.1 | Tab walk: 340 walks, 11,709 stops | Every control reached; none answers only to a mouse. |
| No keyboard trap | 2.1.2 | Tab walk | None. (A secure test holds focus inside itself on purpose, as a dialog does.) |
| A way to skip the navigation | 2.4.1 | Key presses, student and both teacher views | "Skip to main content" is the first stop and works: 3 of 3. Present on all 99 signed-in pages. |
| Pages are titled | 2.4.2 | Read on every whole page | 101 of 101 name their screen ("Grades – MathMaster"). |
| Focus goes where it should in dialogs | 2.4.3 | Key presses on 6 dialogs; the teacher sweep on 3 more | All 6: focus moves in, stays in, Escape closes, focus returns. Since 2026-12-10 also the Response Inspector, the Library's folder dialog and the lesson review (Escape asks first when something has been typed). |
| Focus can be seen | 2.4.7 | Tab walk | Every stop changes visibly on focus. |
| The page states its language | 3.1.1 | Read on every whole page | 101 of 101. |
| Sign-in works by keyboard and announces a failure | 2.1.1, 3.3.1 | Key presses | Tab reaches all nine controls in order; Enter submits; the error is announced. |
| A student can answer and submit by keyboard, and hears the result | 2.1.1, 4.1.3 | Key presses | Typed an answer, tabbed to Submit, pressed Enter; "Not quite…" was announced without focus moving. |
| The math keypad works by keyboard | 2.1.1, 4.1.2 | Key presses | 12 keys, all named; one Tab stop; arrows move; Enter types the key. |
| Names, roles and states of controls | 4.1.2 | Rule set | 0 failures. Every keyboard stop has a name. |
| Timers | 2.2.1, 2.2.2, 4.1.3 | Read on the secure test | The clock is a named button that hides and shows the countdown; it does not announce every second; extra time is labelled. |

## What fails, and what was done

Severity: **blocks** (a person who depends on the keyboard or a screen reader cannot do it at all), **hinders** (they
can, with effort or with something missing), **cosmetic** (a rule is bent; nobody is slowed).

### By WCAG criterion

| WCAG | What was wrong | Severity | Count | One example | Fix | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1.4.3 Contrast | Coloured text too faint in the dark theme | Hinders | 1 place (2 readouts) | Complex Plane Lab: "z = 3 + 1i" in fixed blue is 3.7:1 on the dark background; 4.5:1 is required | Use a lighter blue and purple in the dark theme | **Fixed with the owner's yes** (7.9:1 and 6.7:1; the light theme unchanged). The same lab's red and green, in two modes not swept, computed to 3.5:1 and 2.8:1: **fixed with the owner's yes** (item 9, `650496a5`): the dark theme's own #f28b82 and #5bb974, 7.0:1 and 6.9:1; light unchanged. |
| 1.3.1, 3.3.2 Labels | A text field's only name is its grey hint text, which disappears when you type | Hinders | 24 on the screens read; 15 in the code | Students screen: the search box is announced by its hint "Search student or class" only until a letter is typed. Attendance History: eight "Reason (optional)" boxes with nothing saying which student each is for | Give each field a name a screen reader always has | **Fixed.** Each attendance box is now "Reason for [student] (optional)". |
| 1.3.1, 2.5.3 Labels | The sign-in PIN box is announced as "PIN Show" | Hinders | 1 | The label around the box also wraps the Show button, so its word joined the name | Name the box "PIN" | **Fixed.** |
| 1.3.1 Tables | A column of buttons has an empty header | Cosmetic | 8 tables | Gradebook: the "Details" column is announced as a blank column | Give the header hidden words ("Actions") | **Fixed.** |
| 1.3.1, 2.4.6 Headings | Headings skip from level 1 to level 3 | Cosmetic | 6 teacher screens (31 headings) | Curriculum Pacing: the page title, then "Curriculum pacing" two levels down | Tell screen readers the sections are level 2 | **Fixed** (the headings look the same). |
| 2.4.6 Headings | No main heading on a phone | Cosmetic | Every screen of the new teacher view (32 states) | "Grading" is the page's main heading and was removed entirely on a phone | Keep it for screen readers while not drawing it | **Fixed.** |
| 2.4.6 Headings | A dialog's first heading is level 3 | Cosmetic | 1 dialog | The lesson review's "Review assignment" | Start at level 2 | **Fixed** (the headings look the same). |
| 2.4.6 Headings | Two main headings on one screen | Cosmetic | 1 screen | Math Tools Lab | Tell screen readers the bench's title is level 3, under the workspace's "Math Tools Lab" | **Fixed** (it looks the same). |
| 2.4.6 Headings | No main heading on the sign-in screen on a phone | Cosmetic | 1 screen | The headline is in the side panel, which a phone does not show | Keep the side panel's heading for screen readers on a phone, not drawn | **Fixed** (it looks the same; 30 bytes in the first load, within its budget). |
| 2.4.11 Focus not hidden (WCAG 2.2) | A control the keyboard reaches is hidden under a bar | Hinders | 74 places, 72 on a phone | New teacher view, Home on a phone: Tab moves to "Close in 5 min" and it is under the navigation rail at the foot of the screen | Make the page scroll a focused control clear of the bars | **Fixed: 73 of 74.** |
| 1.4.10, 2.4.7, 2.4.11 | On a phone, the student mastery table is squeezed to 2 pixels wide and cannot be seen, but the keyboard still visits every student's name inside it | Hinders | 1 screen (about 28 hidden keyboard stops) | New view, Grading → Mastery at 390 pixels: only the selected student's card shows; the table beside it is a thin line, and Tab moves through each name in it with nothing visible on screen | Give the table a full row of its own on a narrow screen (above or below the student's card) | **Fixed with the owner's yes** (item 6, `9884a778`): on a narrow screen the table and the card wrap, the table on its own row; laptops unchanged (screenshots identical). The certification of the new view then finds nothing on this screen. |
| 2.4.3 Focus order | The account menu stays open after Tab leaves it, covering what focus moved to | Hinders | 1 | New teacher view's account menu | Close it when focus leaves | **Fixed.** |
| 2.4.3 Focus order | Focus is dropped when a pressed button is replaced | Hinders | 1 | Assignment hub: press "Show progress" and focus falls to the page behind the hub | Move focus to the progress section's heading | **Fixed.** |
| 1.3.1 Landmarks (advice) | Small landmark details | Cosmetic | 15 places | A drawer's own header read as a second page banner; two regions in the Response Inspector with one name; a question's reference card as a landmark inside the main content; a drawer is an `aside` with a dialog role; the Administration tab strip sits outside every landmark | Attributes only | **7 fixed** (the headers, the name, the card). 8 not fixed: the 3 drawers would have to change tag, which a check that runs on every change finds them by; the tab strip (5 screens) would need a new wrapper element. Listed. |

2.4.11 is a WCAG 2.2 criterion. A district held to WCAG 2.1 AA is not held to it, but a keyboard user on a phone is
affected all the same, so it was fixed.

### By screen

| Screen | Before | After |
| --- | --- | --- |
| Sign-in | PIN box named "PIN Show"; no main heading on a phone | Both fixed. |
| Student Home, Assignments, Grades, Rewards, Tests, My Math Path | Nothing found | Nothing found |
| A lesson: all 47 question types | 1 contrast item (Complex Plane Lab, dark theme) | Fixed (the owner's yes); nothing found in either theme |
| Math keypad | Nothing found | Nothing found |
| Secure test | Nothing found (it holds focus inside itself by design) | Nothing found |
| Live Challenge (student) | Nothing found | Nothing found |
| Teacher Home and Live Class (classic) | Nothing found | Nothing found |
| Gradebook (classic) | Empty column header | Fixed |
| Assignments, create and assign (classic) | Headings skip a level | Fixed |
| Students (classic) | Search box named only by hint; empty column header | Fixed |
| Attendance History | 8 "Reason" boxes named only by hint | Fixed |
| Library, Curriculum Pacing, TEKS & Mastery | Search or filter box named only by hint; Pacing's headings skip | Fixed |
| Weekly Path, Path Simulator, Administration (coverage) | Headings skip a level | Fixed |
| Google Classroom (roster) | Empty column header | Fixed |
| Lesson review dialog | Empty column header; first heading is level 3 | Both fixed. |
| Assignment hub | Focus dropped after "Show progress" | Fixed |
| Settings (Class & Bell Schedule, Student Access) | Nothing found | Nothing found |
| New teacher view: Home and all 8 places | 74 controls hidden under a bar; no main heading on a phone; account menu stays open | 73 fixed, heading fixed, menu fixed. Mastery on a phone: the table was squeezed out of sight; fixed with the owner's yes (item 6). |

The full list, with every element, is the sweep's own report (see [How to run it again](#how-to-run-it-again)).

## The prioritized fix list

**Done in this audit** (all without changing what a sighted person sees; each has a test):

1. Name the sign-in PIN box "PIN".
2. Name 15 text fields that had only hint text.
3. Give 8 table columns a header.
4. In the new teacher view: scroll focused controls clear of the bars; keep the main heading on a phone; close the
   account menu when focus leaves it. In the assignment hub: keep focus when "Show progress" is replaced by the grades.
5. Correct the heading level on six teacher screens.
6. Start the lesson review dialog's headings at level 2, and leave the Math Tools Lab one level-1 heading.
7. Landmark details: a drawer's header is not a second banner; two regions named apart; the reference card a named region.

**Next, in order of who is helped most:**

| # | What | Who it helps | Size | Why it is not done |
| --- | --- | --- | --- | --- |
| 1 | A screen-reader review by a person, then fix what it finds | Blind and low-vision students and teachers | Days, plus fixes | Cannot be scripted. |
| 2 | ~~Dark-theme colours in the Complex Plane Lab~~ (blue and purple) | Low-vision students using dark mode | Done | Fixed with the owner's yes on 2026-12-10, and its red and green too (item 9). |
| 3 | Mathematics that a screen reader can move around in (MathML) | Blind students doing algebra | Weeks | A design decision; today a formula is read once as a sentence. |
| 4 | A check that an imported lesson's graph-reading questions have descriptions, enforced and not just warned | Blind students on tests | Days | Belongs with the authoring work. |
| 5 | ~~The new teacher view at 200% text and for target size~~ | Low-vision teachers; anyone on a phone | Done | Fixed with the owner's yes (item 8, `d79bcbc6`). Measured after, on all 33 screens: 200% text passes on laptop and phone; target size passes on all of them; Families → Failure notices on a phone was at first reported for two tick boxes. Looked into on 2026-12-10 and found to be a measuring artefact, not a small target: the check measures a tick box by its name label (a tap on the name ticks it too), which is 260 × 23 px at default text; the box itself is 20 × 20. Both have room around them (the WCAG spacing exception). The check reads the page at one scroll position, where the first two rows sit under the phone's fixed bottom bar, so the bar's "Grading" button counts as their neighbour. With the list scrolled into view, the same check passes all three (3 under 24 px, 3 passing by spacing, 0 failing); at 200% text the names are 93 px tall and none is under 24. Code left as it is; the check was then corrected to judge a row where the page can show it, and the screen passes (all 66 readings of the new view, and the classic view's 146). |
| 6 | Put the new teacher view into the check that runs on every change | Everyone | Half a day | It changes the CI's required checks, which this lane was told not to do. |
| 7 | ~~The mastery table on a phone~~ | Every teacher on a phone; keyboard users most | Done | Fixed with the owner's yes (item 6). |
| 8 | ~~A main heading on the sign-in screen on a phone~~ | Screen-reader users | Done | Fixed on 2026-12-10, once the first load had room. |
| 9 | Landmark details | Screen-reader users, slightly | An hour | Cosmetic. |

## Needs the owner

Each is a decision an engineer should not make alone. A recommendation is given for each.

1. ~~**Dark-theme colours in the Complex Plane Lab.**~~ **Decided yes and done (2026-12-10):** in the dark theme the
   blue and purple readouts, with their arrows and points, are the theme's own lighter blue and purple (7.9:1 and
   6.7:1); the light theme is unchanged. The sweep now finds no WCAG failure on any question type in either theme.
2. ~~**Three teacher dialogs do not close on Escape.**~~ **Decided yes and done (2026-12-10):** the Response Inspector,
   the Library's folder dialog and the lesson review close on Escape when nothing has been typed, and ask first ("Close
   without keeping what you typed?", Close or Keep editing) when something has.
3. **The mastery wheel on a student's My Math Path** has segments smaller than 24 pixels with no room around them.
   The skills are also listed beside the wheel. **Recommendation:** accept the list as the equivalent (WCAG allows
   this) and say so in the report; no change on screen.
4. **Two conformance documents now exist.** `VPAT_2.5_WCAG_MathMaster.md` (October, very detailed, student screens,
   written for engineers) and `accessibility-conformance-report-draft.md` (this audit, shorter, students and
   teachers, written for a buyer). **Recommendation:** the new one becomes the document a district sees, after the
   screen-reader review; the old one is kept as its evidence file.
5. **Who signs, and the contact address.** Both documents leave these blank.
6. ~~**The mastery table on a phone**~~ **Decided yes and done (2026-12-10, `9884a778`).** (new teacher view, Grading → Mastery; the same component draws the classic view's
   TEKS & Mastery screen, which was not measured on a phone). *Before:* at a phone's width the table and the selected
   student's card share one row; the card keeps its 280 pixels and the table is left 2 pixels wide, so a teacher sees
   only the card and a thin line, and Tab walks through about 28 student names nobody can see. *After:* on a narrow
   screen the table takes a full row of its own (above the card), scrolling sideways inside its box as it does on a
   laptop; on a laptop nothing changes. **Recommendation: approve.** It is a layout change, so it is yours.
7. ~~**A contrast-theme edge on the new view's "More"**~~ (the phone rail). **Decided yes on 2026-12-10, and done:** under a
   Windows contrast theme it now has the same edge as every other rail item; nothing changes in any other theme. The
   new view is now checked under contrast themes on every change.
8. ~~**The new teacher view at 200% text and for target size**~~ **Decided yes and done (2026-12-10, `d79bcbc6`);** one reading on a phone was found to be a measuring artefact, see the fix list, item 5. (measured 2026-12-10, 33 screens). On a laptop at 200%
   text the side rail is 76 pixels wide and four of its labels are cut off on every screen; on a phone, Families →
   Failure notices runs past the right edge at 200%. Five screens have a control under 24 pixels with no room around
   it (Live Challenge's two boxes on a laptop; Attendance's "Show history", Mastery's two buttons and class selector,
   Failure notices' two boxes and a Library course button on a phone). *After:* a rail that grows with the text, and
   those controls at least 24 pixels tall. **Recommendation: approve,** as one small layout change each, after the
   mastery table (item 6), which overlaps.
9. ~~**The Complex Plane Lab's red and green in the dark theme.**~~ **Decided yes and done (2026-12-10, `650496a5`).** Two of its modes draw a third and fourth value in red
   (#d93025) and green (#137333): on the dark background 3.5:1 and 2.8:1, under the 4.5:1 text needs. They were not
   part of question 1 (blue and purple), and the sweep does not stage those modes; found by calculation. *After:* the
   dark theme's own lighter red and green, as for the blue and purple; the light theme unchanged. **Recommendation:
   approve,** the same small change.

## A blocker that is not about accessibility

**Resolved on 2026-12-10.** After the lead branch was merged in (`f6ae2342`), the check passes: measured after
`npm run build`, sign-in 136,824 of 142,995 bytes, student Home 705,710 of 709,627, teacher Home 820,536 of 828,676
(8,140 bytes of room). The ceiling was not raised; the lead made the room. What follows is the state this audit found.

The project has a rule that a fix must not add to what the browser downloads first, and a check that enforces it
(`scripts/check-first-load-budget.mjs`). **That check already fails on the district-platform branch before any change
of this audit's**: the teacher's first load is 54 bytes over its ceiling at commit `57734fe4`.

| Path | Bytes at `57734fe4` | Ceiling | Room |
| --- | --- | --- | --- |
| Sign-in | 136,823 | 142,995 | 6,172 |
| Student Home | 705,740 | 709,627 | 3,887 |
| Teacher Home | 828,730 | 828,676 | **54 over** |

It also moves by a few bytes from commit to commit with no source change, because each build writes its own commit
id into those files. So it can pass on one commit and fail on the next for no reason anyone made.

This audit's fixes were measured with the commit id held fixed: sign-in -3, student Home -44,
teacher Home -33 bytes against the same build without them. They add nothing (the totals moved down by a few bytes, which is the compression's own noise). One small fix that
would have added bytes to the first load was not made (fix list, item 8), and the ceiling was not raised. Making room is the lead engineer's queued item 13.

## How it was measured, and how far to trust it

- **The sweep** (`tests/browser/accessibility/sweep.mjs`) opens the real application in Chromium with every
  connection to the live system replaced by an in-memory copy and a made-up school. On each screen state it runs
  axe-core 4.11.4 (the WCAG 2.0 and 2.1 A and AA rules), walks the screen with the Tab key, and reads the page's
  structure.
- **The keyboard tasks** (`tests/browser/accessibility/keyboardAndReaderChecks.mjs`) do nine things with real key
  presses and record what happened.
- **Trust it for:** what it says is broken (each finding names the element), and for "no automated failure".
- **Do not trust it for:** "accessible". A rule set cannot tell whether a description is *useful*, whether the order
  things are announced in makes sense, or whether a blind student can finish a graphing question in reasonable time.
- **One browser.** Chromium only. Most students use Chromebooks, so it is the right first browser, but iPads (Safari)
  were not measured.
- **Synthetic data.** A made-up school. Real lessons imported by teachers may contain things the made-up ones do not.
- **A blind spot in the Tab walk, found while checking the mastery table.** It reports a control that is covered by
  something else, but not one that has no visible area at all (squeezed to nothing, or clipped by its box). The
  mastery table on a phone was counted as "1 control under the rail" for that reason; looked at by hand, it is the
  whole table. The walk is shared with the check that runs on every change, so changing it is the lead engineer's call.

### Not covered

- Google's own sign-in pages (outside the product).
- A secure test beyond its start screen and one question (review, submit, results, corrections).
- A Live Challenge game beyond the lobby and one round, as a student sees it.
- A My Math Path practice session in progress.
- Screens that need a real Google Classroom or a real TEAMS gradebook (stand-ins were used).
- Error and offline states.
- In the new teacher view, what each screen opens next (a student's page, a lesson's detail).
- Emails and downloaded files.
- Any browser but Chromium, and any screen reader.

## How to run it again

```
node tests/browser/accessibility/sweep.mjs                    # everything, 25 to 40 minutes
node tests/browser/accessibility/sweep.mjs --core             # the main screens only
node tests/browser/accessibility/keyboardAndReaderChecks.mjs  # the nine keyboard tasks
node tests/browser/accessibility/report.mjs --compare before/findings.json after/findings.json
```

Both scripts start and stop their own local servers and write into
`tests/browser/artifacts/accessibility-sweep/` (`findings.json`, `report.md`, `keyboard-reader-checks.md`). They are
run by hand and are not one of the checks a change must pass. `tests/browser/accessibility/README.md` has the
options. The summary of this audit's two runs is kept beside this file: `2026-12-sweep-before-and-after.md`.

What keeps the fixes fixed on every change: `tests/platform/accessibilityNamedControls.test.mjs`.
