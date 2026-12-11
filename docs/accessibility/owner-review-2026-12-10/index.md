# Three accessibility changes waiting for your yes (10 December 2026)

**Update, later on 10 December 2026: you said yes** ("I accept all of your recommendations", 22:31 UTC). All three
changes are now made on the accessibility work branch, exactly as shown below and no wider, one change each. They
reach teachers and students only when that branch is released, as with any other change. The rest of this page is
kept as it was when you decided, so it stays a record of what you were shown.

*As written before your decision:* **Nothing on this page has changed in MathMaster.** Each change below is built,
tested and ready, but it is not in the product and will not be until you say yes. A yes to one does not bring in the
others.

The pictures come from the test copy of MathMaster with an invented school ("Adler, Parker", "Example, Avery" and so
on). No real student or teacher appears in them.

---

## 1. The TEKS & Mastery table on a phone (item 6)

| Today | After |
| --- | --- |
| ![Today: the table is a thin line beside the student's card](6-mastery-phone-before.png) | ![After: the table is shown in full, the card under it](6-mastery-phone-after.png) |

- **What a teacher sees today:** on a phone, Grading → Mastery (and the classic TEKS & Mastery screen) shows only the
  selected student's card. The table of every student's mastery beside it is squeezed to a thin line (the grey line
  down the left), so it cannot be read at all. A teacher using a keyboard is still taken through about 28 names they
  cannot see.
- **What they would see after:** on a phone, the table gets the full width (it scrolls sideways inside its box, as it
  does on a laptop), with the student's card underneath. On a laptop nothing changes: the two sit side by side exactly
  as today (checked picture against picture).
- **Who it helps:** every teacher who opens Mastery on a phone; keyboard users most.
- **Recommendation: yes.**
- (The bar across the middle of both pictures is the phone's menu at the bottom of the screen, caught where it sat.)

## 2. The new teacher view with large text, and a few small buttons (item 8)

| Today, text at 200% | After, text at 200% |
| --- | --- |
| ![Today: Grading, TEAMS, Families and Students are cut off on the left](8-rail-laptop-200pct-before.png) | ![After: the menu on the left is wider and every word fits](8-rail-laptop-200pct-after.png) |

- **What a teacher sees today:** a teacher who makes the browser's text larger (200%) sees "Grading", "TEAMS",
  "Families" and "Students" cut off in the menu on the left, on every screen of the new view. On a phone at 200%, the
  Failure notices screen runs off the right edge. And a few buttons are smaller than the size the accessibility
  guidelines ask for (24 pixels): Live Challenge's mix sliders, the Library's folder list, "Show history" in
  Attendance, the buttons along the top of TEKS & Mastery, its class selector, and a student's name in its table.
- **What they would see after:** at normal text size, nothing moves (checked picture against picture). With larger
  text, the menu on the left grows with the words, and Failure notices fits the phone. The small buttons become at
  least 24 pixels tall: a few pixels taller than today. These components are also on the classic screens, so the same
  buttons there get the same few pixels.
- **Measured after:** with this change every screen of the new view passes at 200% text, laptop and phone, and every
  screen passes the button-size check but one (below).
- **Not solved yet:** on a phone, the three tick boxes in Failure notices still measure under 24 pixels in the
  automated check, and why is not yet clear. It needs a closer look before it can be fixed properly.
  *(Later on 10 December: looked into. The check was measuring the boxes while the phone's bottom bar covered them;
  with the list scrolled into view they pass. Nothing needs changing on screen.)*
- **Who it helps:** teachers with low vision who use larger text; anyone tapping on a phone or tablet.
- **Recommendation: yes.**

## 3. Two more colours in the Complex Plane Lab, dark theme only (item 9)

| | Today | After |
| --- | --- | --- |
| Dark theme | ![Today: the red "w" is hard to read on the dark background](9-complex-plane-dark-before.png) | ![After: a lighter red, easy to read](9-complex-plane-dark-after.png) |
| Light theme | ![Today, light theme](9-complex-plane-light-before.png) | ![After, light theme: the same](9-complex-plane-light-after.png) |

- **What a student sees today:** in the dark theme, the lab writes a second number in dark red ("w = -2 + 4i") and a
  result in dark green. On the dark background they are hard to read (3.5:1 and 2.8:1; the guideline asks for 4.5:1).
  You already approved the same change for the blue and the purple; these two were not part of that question.
- **What they would see after:** in the dark theme only, the red and green become the dark theme's own lighter red and
  green (7.0:1 and 6.9:1), with the arrow and dot on the graph matching. The light theme does not change at all (the
  two light pictures are identical).
- **Who it helps:** students with low vision who use the dark theme.
- **Recommendation: yes.**

---

## For the engineer: what was applied

The owner approved these on 2026-12-10 at 22:31 UTC, and they are applied on the lane branch. Each change was one
commit, prepared on 2026-12-10 before that approval, and is kept here as a patch:

| Item | Patch | What it touches |
| --- | --- | --- |
| 9 | `prepared-fixes/0001-APPROVED-AND-APPLIED-…red-an….patch` | `src/tools/complexPlane/ComplexPlaneLab.jsx`, its test |
| 6 | `prepared-fixes/0002-APPROVED-AND-APPLIED-…mastery-matrix….patch` | `src/TexasStandardsDashboard.jsx`, `scripts/accessibility-baseline.json` (its one key comes out), its test |
| 8 | `prepared-fixes/0003-APPROVED-AND-APPLIED-…new-teacher-view-at-200….patch` | `teacherNext.css`, `teamsFailureNotices.css`, `LiveChallengeTeacher.jsx`, `AssignmentLibraryBase.jsx`, `AttendanceHistoryPanel.jsx`, `TexasStandardsDashboard.jsx`, its tests |

They apply in that order on `claude/lane-accessibility` at `d05e4443` (`git am`). Item 8's patch touches
`TexasStandardsDashboard.jsx` after item 6's: to take 8 without 6, apply 6's hunks to that file by hand or ask for a
separate patch. Checks run on all three together: lint, both builds, the first-load budget (the first-load content
is the same before and after, file names apart), and the four platform shards (results in the lane's status file).
Each fix has its own test, and each test was shown to fail when its fix was undone.

**Applied (2026-12-10, after the owner's yes):** on `claude/lane-accessibility`, after merging the lead branch at
`491931bb`: item 9 `650496a5`, item 6 `9884a778`, item 8 `d79bcbc6`. The three commits make exactly the change in
these patches (`git diff 491931bb d79bcbc6` equals `git diff d05e4443 a21bb125`, index lines aside). Gate results are
in the lane's status file.
