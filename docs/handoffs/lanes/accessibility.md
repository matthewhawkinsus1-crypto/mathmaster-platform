# Lane: accessibility

Branch `claude/lane-accessibility`, cut from `claude/district-platform-phase2`. The brief is
`accessibility-brief.md` beside this file. This file is the state of the work, for a successor who has not seen the
first session's conversation.

Continued by a successor session (from 2026-12-10, 13:25 UTC).

## What was found on arrival (read this first)

The brief said nothing was written and nothing was measured. That was out of date. Already in the repository:

- a CI ratchet, `npm run certify:accessibility`, holding about 85 student and teacher scenes at an axe-core baseline
  of zero (`tests/browser/accessibilityCertification.mjs`, `scripts/accessibility-baseline.json`);
- a keyboard sweep of 54 question types, a contrast review in light and dark, forced-colours, 200% text, reflow and
  target-size runs (`.github/workflows/accessibility-certification.yml`, `docs/accessibility/KEYBOARD_SWEEP.md`);
- a long engineering draft report, `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` (2026-10-25, student screens).

So this lane measured what that work had not (sign-in, the new teacher view, both themes under axe, every question
type under axe) and wrote the two documents a buyer can read.

## Done (all five backlog steps, and the contract test)

1. **The sweep.** `tests/browser/accessibility/` (`sweep.mjs`, `scenes.mjs`, `checks.mjs`, `rules.mjs`, `report.mjs`,
   `servers.mjs`, `README.md`). 172 screen states × 2 sizes × 2 themes = 688 readings; axe-core, the certification's
   Tab walk, and a structure read. Hand-run; not in CI.
2. **Keyboard and screen-reader checks.** `tests/browser/accessibility/keyboardAndReaderChecks.mjs`: nine tasks
   (K1 to K9), 28 checks, real key presses.
3. **The audit.** `docs/accessibility/2026-12-accessibility-audit.md`, with the two runs compared in
   `docs/accessibility/2026-12-sweep-before-and-after.md`.
4. **The draft ACR.** `docs/accessibility/accessibility-conformance-report-draft.md` (DRAFT, not for distribution).
5. **Invisible fixes**, each with a mutation-checked test in `tests/platform/accessibilityNamedControls.test.mjs`
   (13 tests, 20 deliberate breaks all caught):
   - sign-in PIN box named "PIN" (was "PIN Show"): `src/LoginScreen.jsx`;
   - 15 text fields that had only a placeholder for a name: `StudentsRoster`, `AssignmentLibraryBase`,
     `PacingControls`, `AttendanceHistoryPanel`, `TexasStandardsDashboard`, `AssignmentQuestionEditor`,
     `RelationshipModel`, `teacherDialogViews`, `PathSimulator`, `StudentSupportDashboard`, `WorkflowRunner`,
     `ClassroomSync` (3), `PointMeaningBuilder`;
   - 8 empty table headers given visually hidden words: `gradebookTabView`, `ClassroomManagerV2` (2),
     `StudentsRoster`, `AdaptivePreview`, `ClassroomSync` (2), `DemoExperience`;
   - headings that skipped from level 1 to 3 given `aria-level={2}` (31 headings, six files: `AssignmentIntakeBase`,
     `PathSimulator`, `WeeklyPathControls`, `WeeklyPathExplainer`, `PacingControls`, `PathCoverageAudit`);
   - new teacher view (`teacherNext.css`, `TeacherTopBar.jsx`): focused controls scroll clear of the bars
     (scroll-padding), the level-1 heading is kept for screen readers on a phone, the account menu closes when focus
     leaves it;
   - assignment hub (`AssignmentHub.jsx`): focus goes to the progress heading when "Show progress" is replaced.

## The numbers

Final full run at `188ca25f` (172 of 172 scenes, 688 readings; keyboard checks 27 of 28 pass, 1 note).

| | Before | After |
| --- | --- | --- |
| WCAG 2.1 A/AA rule failures (places / sightings) | 1 / 2 | 0 / 0 |
| Keyboard problems, Tab walk (places / sightings) | 74 / 174 | 1 / 1 (mastery table on a phone; owner item 6) |
| Placeholder-only fields on the screens read | 24 | 0 |
| Advice items, not WCAG failures (places / sightings) | 75 / 216 | 9 / 34 |
| Keyboard task checks | 25 of 27 pass, 1 fail, 1 note | 27 of 28 pass, 0 fail, 1 note |

## Gate results for the `src/` change

Run on 2026-12-10 on the tree that is committed (`functions/` and `functions-path-admin/` installed):

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| `npm run build:firebase` | exit 0 |
| `npm run test:platform -- --test-shard=1/4` | 5,138 tests: 5,137 pass, 0 fail, 1 skipped (not this lane's) |
| `--test-shard=2/4` | 4,963 tests: 4,961 pass, 0 fail, 2 skipped (not this lane's) |
| `--test-shard=3/4` | 5,102 tests: 5,102 pass, 0 fail |
| `--test-shard=4/4` | 4,952 tests: 4,952 pass, 0 fail |
| New tests | `tests/platform/accessibilityNamedControls.test.mjs`: 13 pass; 20 deliberate breaks of the code, each turned its test red |
| First-load budget | **exit 1, as on the base branch before any change** (see "For the lead" below). With the commit id pinned, the fixes change signIn by -3, studentHome by -44 and teacherHome by -33 bytes: nothing added. |

## Half done, or not done, and exactly where

Nothing half done at the moment.

## Next, in order

### Mechanical: any model can do this

1. ~~Merge the lead branch; `npm ci` in the root, `functions/` and `functions-path-admin/`.~~ **Done** by the successor:
   merged `f6ae2342` (merge commit `da484ff3`, no conflicts). Gates on the merged tree: lint exit 0; `npm run build`
   exit 0; `npm run build:firebase` exit 0; first-load budget **exit 0** (see below); shards 1/4 5,188 tests (5,186
   pass, 0 fail, 2 skipped), 2/4 5,114 (all pass), 3/4 5,125 (5,124 pass, 0 fail, 1 skipped), 4/4 4,912 (all pass).
2. ~~Re-run the full sweep and the keyboard checks; replace the "After" numbers.~~ **Done** at `7366e4c7` (fixes
   committed, lead branch merged): 172 of 172 scenes, 688 readings; WCAG 1 place / 2 sightings; keyboard 1 / 1;
   advice 22 / 78; keyboard checks 28: 27 pass, 0 fail, 1 note. The audit and `2026-12-sweep-before-and-after.md`
   carry these; the audit's note on the old "After" column is deleted, and its first-load section marked resolved.
3. ~~The one remaining hidden control (Mastery on a phone).~~ **Investigated; cannot be fixed invisibly.** On a phone
   the "Student mastery matrix" region (`src/TexasStandardsDashboard.jsx`, the matrix view's grid
   `minmax(0, 1fr) minmax(min(100%, 280px), 370px)`) gets a 0 px column: the region is 2 px wide and the teacher sees
   only the selected student's card. Tab still walks ~28 student-name buttons inside it; Chromium does not scroll the
   page to a control with no visible area, so focus goes off screen. Desktop is fine (page follows focus). The fix is a
   layout change (the table on its own row on a narrow screen): **Needs the owner, item 6**. Probe and screenshot were
   taken with synthetic data only. Audit, ACR (2.4.7 Teacher now Partially Supports; 1.4.10 and 2.4.11 remarks) updated.
4. ~~Lesson review dialog headings; Math Tools Lab's two level-1 headings.~~ **Done** (`1e6600cb`): the dialog's title
   `aria-level={2}`, its step headings and the two parts drawn by `RepresentationAudit.jsx` and `AdaptivePreview.jsx`
   `aria-level={3}`, the two warning panels' `headingLevel` one up (3 on a phone, 4 on a laptop: their own rule, "one
   below the heading the panel sits under"); the bench's title in `src/dev/MathToolsLab.jsx` `aria-level={3}`.
   Sweep of both screens after: 0 advice in 20 readings (heading-order 4 places → 0). Screenshots of the dialog in all
   four steps, laptop and phone (101 images): identical before and after except a 2 px strip where the dialog's
   scrollbar is, which differs between two runs of the same code too. Tests: 3 new in
   `accessibilityNamedControls.test.mjs` (16 now), 8 deliberate breaks all red. **First load:** with the commit id
   pinned, studentHome +13 and teacherHome +14 bytes; with the build's file-name hashes and build time masked, every
   first-load file is byte-identical before and after. The bytes are the new names of the lazy chunks that changed,
   not code; the budget passes with about 8 KB of room. Recorded here so the lead can disagree.
5. ~~Fifteen advice-level landmark items.~~ **7 fixed, 8 left** (`a72db6f8`): `role="none"` on the drawers' own
   `<header>` (`AssignmentHub.jsx`, `StudentProfileDrawer.jsx`; 3 places), the Response Inspector's table region named
   "Field comparison table" apart from its "Field Comparison" section (`ResponseInspectorFieldView.jsx`; 2 places; the
   two tests that find it by name, `responseInspectorScreen.test.mjs` and the browser journey
   `teacherWorkflow/responseInspectorJourneys.mjs`, follow), the reference card a named region
   (`ReferenceInfoCard.jsx`; 2 places). Sweep of those screens after: 3 advice places left, the drawers' `aside`. Not
   fixed: the drawers are `<Dialog as="aside">` with a dialog role (3 places): a `div` would need two source-pinned
   tests and the certification driver's locator `aside[aria-label^="Learning profile for"]` changed, for advice only;
   the Administration tab strip outside every landmark (5 places) needs a new wrapper element. 3 new tests, 6
   deliberate breaks all red. Also: `newAssignmentRulesPreflight.test.mjs` pinned the warning panels' heading level as
   text; re-anchored to the behaviour it protects (the panels side by side, at one level), 3 breaks all red
   (`e052271f`).
6. ~~The new teacher view at 200% text, 320 px and target size, measure only.~~ **Measured** on 2026-12-10 with
   `studentShellLargeText.mjs --teacher --check=text,targetsize`, pointed at `NEW_TEACHER_VIEW_SCREENS` by a local edit
   that was not committed (no CI job added). 33 scenes: reflow at 320 px 33/33 pass; text spacing 66/66 pass; 200%
   text on a phone 32/33 (Families → Failure notices runs past the edge, 21 text boxes); 200% text at the Chromebook
   size 0/33 (the 76 px rail cuts "Grading", "TEAMS", "Families", "Students" on every screen); target size laptop 32/33
   (Live Challenge: two 16 px boxes), phone 29/33 (Attendance "Show history" 22 px; Mastery "Item Analysis", "TEKS
   Pathway" and the class selector; Failure notices two 23 px boxes; Library "Algebra II" 15 px). All are layout:
   **Needs the owner, item 8.** Audit and ACR (1.4.4 Teacher now Partially Supports, 1.4.10, 1.4.12, 2.5.8) updated.
7. ~~(Lead's decision 1) A level-1 heading on the sign-in screen on a phone.~~ **Done** (`d8944895`): at 900 px
   and below the brand panel, which holds the page's only `h1`, is clipped to nothing (`src/LoginScreen.css`) instead
   of `display: none`; it holds no control. Screenshots at 390, 768, 900, 901 and 1366 px, light and dark, student
   and teacher (20): identical before and after. Sweep of sign-in after: 0 advice in 8 readings
   (`page-has-heading-one` 2 places → 0), keyboard 0. **First load**, commit id pinned: signIn +30, studentHome +11,
   teacherHome +17 bytes (the rule is in the shared stylesheet); the budget passes (signIn 136,848 of 142,995). The
   lead allowed this one fix to add bytes if it fits. Test: 1 new, 4 breaks red.
8. ~~(Lead's decision 2) The new teacher view's screens in the CI ratchet, at today's count.~~ **Done.**
   `NEW_TEACHER_VIEW_SCREENS` in `tests/browser/accessibilityTeacherScreens.mjs` (Home, every screen of the 8 places,
   the chrome: 33 scenes) is in `CERTIFIED_SCREENS` with `ownJob`; the new CI job `browser-accessibility-new-teacher-view`
   (`accessibility-certification.yml`) names its 9 screens, so the ratchet's 25-minute job keeps its time, and the
   forced-colours step of `theme-certification.yml` names them beside the Math Tools Lab's. Not in `TEACHER_SCREENS`
   (the large-text CI jobs read it; see item 6). The hand-run sweep imports the same scenes. Baseline: one key added,
   `teacher-new-grading/mastery|phone|mm-focus-obscured: 1` (owner item 6, open), so it can only go down; nothing else
   changed (it listed nothing before). History, so a successor is not surprised: the first form (`15f8a360`) failed
   `forcedColors.test.mjs`, because the forced-colours walk (no baseline) failed the phone rail's "More" (a
   `<summary>`, which `src/theme/forcedColors.css` gives no edge). The lead had option B pushed (`200d54cb`: a screen
   set of its own, outside the forced-colours walk) while the owner was asked; the owner said yes to the edge at 17:38
   UTC ("yes add the high-contrast outline", in the lead's session, read there by this session), so `4e17a2e4` adds the
   forced-colours-only rule in `teacherNext.css` and restores the first form. Forced-colours walk of the new view after:
   132 of 132 readings pass. Normal display: screenshots of Home, Grading and the account menu, laptop and phone, light
   and dark, and the More sheet open, identical but for a countdown's minutes. First load: content identical with
   build hashes masked (`teacherNext.css` is not in it). Found on the way: Families → Failure notices showed the
   harness's "no fake for the callable" banner (`prepareTeamsNotices`), so the sweep had audited the banner; a stand-in
   over invented students answers it now (`tests/browser/teacherWorkflow/fakeAdminScreens.js`). Tests: the contract
   tests that pin the certified lists, `accessibilityCiShards.test.mjs` and `forcedColors.test.mjs` list the new view
   with a comment each; new tests hold its job and the edge (12 deliberate breaks across both forms, all red). No test
   loosened.
9. Merge the lead branch whenever the watchdog says it moved; re-run the gates.
10. ~~(Owner's decision 1) The Complex Plane Lab's dark-theme readouts.~~ **Done** (`2d338a27`, `56bd9858`):
    `src/tools/complexPlane/ComplexPlaneLab.jsx` draws #1a73e8 as #8ab4f8 and #8a3ffc as #c58af9 in the dark theme
    only (the theme's primary and accent; 7.9:1 and 6.7:1 on the dark surface), readout, point and arrow alike; it
    follows `data-theme` on `<html>` (a MutationObserver), and plain colours because the plane sets SVG attributes.
    Screenshots, laptop and phone: light identical before and after; dark differs only in the readout and the plane.
    Sweep of all 47 question types after: WCAG 0 in 188 readings. First load: the first version imported
    `readMathMasterTheme`, which kept that function in the first-load bundle (about 50 bytes); `56bd9858` reads the
    attribute itself. Test: 1 new (contrast against every dark surface in `tokens.css`), 5 breaks red. Not changed:
    the lab's red and green (3.5:1, 2.8:1 in the dark theme, two modes the sweep does not stage): **Needs the owner,
    item 9.**
11. ~~(Owner's decision 6) Escape on the three teacher dialogs.~~ **Done** (`d162575a`): `src/ui/escapeAsksFirst.js`
    (`useEscapeThatAsks(typed, close)`, the app's own confirm "Close without keeping what you typed?", Close / Keep
    editing), wired into `StudentResponseInspector.jsx` (a note or score typed; held while busy),
    `AssignmentLibraryBase.jsx` (a new folder name, or a rename that differs; delete holds nothing) and
    `LessonPreflightModal.jsx` (the draft, a repair applied, or a repair instruction; held while busy). Close buttons
    unchanged. `accessibleDialog.test.mjs` moved the three from "Escape off" to a test of their own (the other three
    dialogs keep the old rule); 8 breaks red. The CI teacher sweep (`teacherScreensA11ySweep.mjs`) lost its three
    owner-decision entries and checks the review's dialog in two parts (focus and Tab on its first step, Escape after
    the last step's other checks), since Escape now closes it: run on those three screens, 168 checks pass, 0 findings.
    By hand in the folder dialog: nothing typed, Escape closes; "Unit 4" typed, Escape asks; Keep editing keeps
    "Unit 4"; Escape then Close closes. First load (commit id pinned, items 10 and 11 together): signIn -5,
    studentHome +7, teacherHome +10 bytes; the only first-load change, hashes masked, is one entry naming the new shared
    lazy chunk in the loader's map; no code runs at first load that did not before. The budget passes.

### For the lead: ready to merge

The branch merges the spine at `b3a0b1ce` (`7dc3a7cd`). One CI job is added (`browser-accessibility-new-teacher-view`,
about 6 minutes here for 66 readings), the forced-colours step names 9 more screens (about 6 minutes here for 132
readings), and one baseline key is added; no threshold or test is loosened.

### Earlier note

`claude/lane-accessibility` merges cleanly onto the spine at `0bb8e2cff` (merged in at `286dc6b6`). One CI job is
added (`browser-accessibility-new-teacher-view`, about 6 minutes here for 66 readings) and one baseline key; no
threshold is loosened. Two source-pinned tests were re-anchored to the behaviour they protect (item 4 and 5 above),
each mutation-checked.

### For the lead (new)

- **A blind spot in the shared Tab walk** (`tests/browser/accessibilityKeyboardReach.mjs`, `obscured()`): it samples
  only points inside the viewport and only reports a control *covered* by another element, so a focused control with
  no visible area (clipped to nothing by its box, or off screen because the page did not follow) is never reported.
  That is why Mastery on a phone read as "1 control under the rail". It is shared with the CI certification, so this
  lane did not change it. Recommendation: report a focused control whose visible area (clipped by its scrolling
  ancestors and the viewport) is zero as `mm-focus-obscured`.

### Decided by the lead (13:42 UTC, after the handover)

1. **First-load budget:** there is room again (measured on the merged tree after `npm run build`: signIn 136,824 of
   142,995, studentHome 705,710 of 709,627, teacherHome 820,536 of 828,676 bytes). The waiting fix (a level-1
   heading on the sign-in screen on a phone) may go ahead if nothing visible changes and the budget still passes.
2. **The new teacher view goes into the CI ratchet** (`TEACHER_SCREENS`): fix what changes nothing visible, record
   the rest at today's count, never loosen a threshold, keep `ciWorkflow.test.mjs` and `ciPlan.test.mjs` green.
3. **The strategy document's stale line** is already corrected on the lead branch.

These follow the mechanical list, as items 7 and 8 there.

## Decided by the owner (2026-12-10, 14:15 UTC, "accept all" to `docs/commercial/owner-decisions.md`; recorded in the lead's decision log, `docs/plans/2026-12-09-district-platform-decisions.md` section 7)

Relayed by the lead and checked by this session in the previous lead session's transcript (the owner's own message).

- **1 (approved, to build):** Complex Plane Lab readouts lighter in the dark theme only, arrows to match. Its own
  commit, a before/after note, a test, the first load measured before and after. Item 10 below.
- **3 (accepted):** the list beside the mastery wheel is the wheel's equivalent. No change on screen; the draft ACR
  (2.5.8) says so.
- **6 (approved, to build):** the Response Inspector, the Library's folder dialog and the lesson review close on
  Escape when nothing is typed, and ask first when something is. Its own commit, as for 1. Item 11 below.
- **7 (accepted):** the new draft ACR becomes the buyer's document after a person's screen-reader test; the October
  one stays as its evidence file. The draft ACR says so.

The lead asked for 1 and 6 after the ratchet work (item 8).

## Owner items 6, 8 and 9: applied (2026-12-10, after the owner's yes)

The owner accepted all of the lead's recommendations (the lead's session, 2026-12-10, 22:31 UTC: "I accept all of
your recommendations"). The three prepared commits are applied on this branch, one commit each, after merging the
spine at `491931bb` (a fast-forward): `650496a5` (item 9), `9884a778` (item 6), `d79bcbc6` (item 8). The change is
exactly what the owner was shown: `git diff 491931bb d79bcbc6` equals `git diff d05e4443 a21bb125` (index lines
aside), the patches in `docs/accessibility/owner-review-2026-12-10/prepared-fixes/`. The ratchet goes down in the
item 6 commit: `scripts/accessibility-baseline.json` loses its only key
(`teacher-new-grading/mastery|phone|mm-focus-obscured: 1`), so its counts are now empty.

Gates at `d79bcbc6` (separate worktree): lint 0; build 0; build:firebase 0; first-load budget 0 (signIn 136,843,
studentHome 705,767, teacherHome 820,593; ceilings 142,995 / 709,627 / 828,676, the baseline not raised); shards
20,589 tests, 20,586 pass, 0 fail, 3 skipped (5,188 / 5,064 / 5,265 / 5,072). The ratchet on the new teacher view (the
CI job's `ONLY=` list, 33 screens × laptop and phone): passed, every screen 0 rules and 0 nodes, the mastery screen
on a phone included, against the empty baseline. 200% text and target size on the new view's 33 screens at `d79bcbc6`
(`studentShellLargeText.mjs --teacher --check=text,targetsize`, pointed at the new view by a local edit, not
committed): 200% text passes on every screen, laptop and phone; target size passes on 65 of 66, the exception still
Failure notices on a phone (two boxes measured 260 × 23 px, as before the fix). Looked into on 2026-12-10 and found to be a measuring artefact, not a small target: the check measures a tick box by its name label (a tap on the name ticks it too), which is 260 × 23 px at default text; the box itself is 20 × 20. Both have room around them (the WCAG spacing exception). The check reads the page at one scroll position, where the first two rows sit under the phone's fixed bottom bar, so the bar's "Grading" button counts as their neighbour. With the list scrolled into view, the same check passes all three (3 under 24 px, 3 passing by spacing, 0 failing); at 200% text the names are 93 px tall and none is under 24. Code left as it is. Then, at the lead's
request, the check itself was corrected (`447e9c27`, `tests/browser/support/targetSize.mjs`): a target pinned to the
screen carries the page's scroll range, and a page target passes against it when some scroll position shows it whole
with nothing pinned in its circle; same-layer neighbours, a pinned target itself and a page target no scroll position
shows whole are judged as before. Six unit tests in `keyboardSweepTargetSize.test.mjs`, a browser check on four
fixture pages (`tests/browser/targetSizePinnedBar.mjs`, not in CI: the lead's call), six deliberate breaks each red
(the collector's own break only in the browser check). Measured with it at that commit: new view 66 of 66 readings
pass (Failure notices phone: 3 under 24, 3 by spacing, 0 crowded); classic view 146 of 146 (253 under 24, all by
spacing). ACR 2.5.8 Teacher: Supports. Gates at `447e9c27` (spine `7192f48e` merged first): lint 0, build 0, build:firebase 0,
budget 0 (signIn 136,841 / studentHome 705,774 / teacherHome 820,610), shards 20,595 tests, 20,592 pass, 0 fail,
3 skipped. The audit
and the draft ACR now say items 6, 8 and 9 are done (ACR: 1.4.4 Teacher and 2.4.7 Teacher now Supports).

What the prepared versions measured (before they were applied, at `a21bb125`):

- **Item 9:** the lab's red and green in the dark theme → #f28b82, #5bb974 (7.0:1, 6.9:1); light identical. 3 breaks red.
- **Item 6:** the matrix and the card in a wrapping row (matrix basis 200px): identical on laptops in both views; on a
  phone the matrix takes the width. Certification of Grading after: nothing found; the baseline's key comes out. 3
  breaks red.
- **Item 8:** the rail `calc(76 * var(--mm-px))` (76px at 100%); Failure notices' grid column may shrink and its kind
  buttons wrap; 24px minimum on Live Challenge's sliders, the Library tree's buttons, "Show history", the TEKS views'
  buttons, the class selector, a matrix name, the notice subject box. Measured after: 200% text passes on all 33
  screens (laptop and phone), and target size on all but one: **Failure notices' three tick boxes on a phone still
  measure 260 × 23 px in the large-text runner, though the stylesheet sets 20 × 20; explained since, see below: a measuring artefact.**
  At 100% text, screenshots identical. 9 breaks red.

## Needs the owner

1. ~~**Dark-theme colours in the Complex Plane Lab**~~ (decided yes; done, item 10). Before: readouts in fixed
   blue #1a73e8 and purple #8a3ffc, 3.7:1 and 3.3:1 on the dark background. After: lighter shades reaching 4.5:1 in
   the dark theme only, arrows to match. Recommendation: approve.
2. ~~**Three teacher dialogs do not close on Escape**~~ (decided yes; done, item 11) (Response Inspector, Library folder dialog, lesson review), on
   purpose, to protect typed text. Recommendation: Escape closes when nothing is typed, asks when something is.
3. **The mastery wheel's small targets** on My Math Path. Recommendation: accept the list beside it as the
   equivalent; no change on screen.
4. **Two conformance documents exist.** Recommendation: the new draft becomes the buyer's document after a
   screen-reader review; the October one stays as its evidence file.
5. **A screen-reader review by a person, a reviewer's sign-off, and a contact address.** No script can supply these,
   and the draft must not be distributed without them.
6. ~~**The mastery table on a phone is squeezed out of sight**~~ (decided yes; applied, `9884a778`) (new view, Grading → Mastery; the same component draws the
   classic TEKS & Mastery screen, not measured there on a phone). Before: a 2 px table beside the student's card, ~28
   invisible keyboard stops. After: on a narrow screen the table gets its own full row above the card; laptops
   unchanged. Recommendation: approve.
7. ~~A contrast-theme edge on the new view's "More".~~ **Decided: yes** (the owner, 2026-12-10, 17:38 UTC). Built in
   `4e17a2e4` (item 8).
8. ~~**The new teacher view at 200% text and for target size**~~ (decided yes; applied, `d79bcbc6`; one tick-box
   reading still open, above): a rail that grows with the text, and the
   five small controls at least 24 px. Recommendation: approve, one small change each, after item 6.
9. ~~**The Complex Plane Lab's red and green in the dark theme**~~ (decided yes; applied, `650496a5`) (3.5:1 and 2.8:1; two modes). After: the theme's lighter
   red and green, as for blue and purple. Recommendation: approve.

## For the lead: the first-load budget already fails on the base branch

Measured after `npm run build` with no change to `src/`:

| Path | Bytes at `57734fe4` | Ceiling (baseline + 8192) | Room |
| --- | --- | --- | --- |
| signIn | 136,823 | 142,995 | 6,172 |
| studentHome | 705,740 | 709,627 | 3,887 |
| teacherHome | 828,730 | 828,676 | **-54 (over)** |

`node scripts/check-first-load-budget.mjs` exits 1 on `claude/district-platform-phase2` at `57734fe4`. The build
writes the commit id into several first-load files, so the total also moves by a few bytes from commit to commit
with no source change. The baseline was not raised. This lane's fixes, measured with the commit id pinned
(`VITE_MATHMASTER_GIT_SHA=57734fe4525f npm run build`): signIn -3, studentHome -44, teacherHome -33 bytes against
the same build without them, so they add nothing; teacherHome is still 21 bytes over, as it was 54 over before.

## How to run and verify

```
npm ci && (cd functions && npm ci) && (cd functions-path-admin && npm ci)
node tests/browser/accessibility/sweep.mjs                    # everything, 25 to 40 minutes
node tests/browser/accessibility/sweep.mjs --core             # the main screens
node tests/browser/accessibility/sweep.mjs --only=sign-in,teacher-new-home --themes=light
node tests/browser/accessibility/keyboardAndReaderChecks.mjs  # K1..K9 (--only=K4)
node tests/browser/accessibility/report.mjs --compare before/findings.json after/findings.json
node --test tests/platform/accessibilityNamedControls.test.mjs
npm run lint
```

The scripts start and stop their own local servers, refuse every non-local request, and write to
`tests/browser/artifacts/accessibility-sweep/` (git-ignored). They exit 0 whatever they find.

**Screens reached (172 states):** sign-in (student and teacher tabs); student Home, Assignments, an open lesson,
Grades, Rewards, Tests & Exams, the More menu, My Math Path; all 27 registry tools and 20 legacy question types;
the math keypad; a secure test's start screen and one question; a Live Challenge lobby and round; all 30 classic
teacher screens of the certification (73 states, Home, Live Class, Gradebook, Assignments, settings among them);
the new teacher view's Home and every tab of its 8 places, its account menu and Find (33 states).

**Not reached, and why:** Google's own sign-in pages (not the product); a secure test past one question, a Live
Challenge game past one round, a My Math Path session in progress (the harness stages only the start); screens that
need a real Google Classroom or TEAMS account (stand-ins used; synthetic data only); error and offline states (not
staged); what each new-view screen opens next; emails and downloads; any browser but Chromium; any screen reader.

## Decisions made, so a successor keeps them

- **Severity:** *blocks* = a keyboard or screen-reader user cannot do it at all; *hinders* = can, with effort or
  something missing; *cosmetic* = a rule is bent and nobody is slowed. The rule-to-severity table is
  `tests/browser/accessibility/rules.mjs`.
- **Places and sightings:** a place is one element on one screen; a sighting is each size and theme it was seen in.
- **An invisible fix** is an attribute a sighted user never sees (`aria-label`, `aria-level`, visually hidden text,
  `tabIndex={-1}`), or where focus goes or the page scrolls when focus moves. Anything that changes a pixel at rest
  (colour, size, spacing, wording) is the owner's.
- **Advice is not failure:** axe's "best-practice" rules are reported apart and never counted as WCAG failures.
- **By design:** a secure test holds Tab inside itself; the Tab walk reports that as a loop and the sweep lists it
  apart with its reason (`BY_DESIGN` in `scenes.mjs`).
- **Harness artefacts are excluded by name, with the reason beside them** (`ignoreRules` in `scenes.mjs`), and
  page-level rules are not asked of a standalone test page.
- **Two columns in the ACR** (Student, Teacher), and "Not Evaluated" used at A and AA wherever nobody tested.
- **First load:** measured with the commit id pinned; a fix that grows any path is not made.

## 2026-12-11: student screens review (owner's yes, 04:39 UTC)

- Item 1, the sign-in page's blue panel: applied, `6a42aaa5` (four values in `src/LoginScreen.css`, exactly as
  reviewed). Measured after, both themes: nothing on the panel fails. First load, commit id pinned: signIn 5 bytes
  smaller than the spine alone. Gates at `6a42aaa5` (spine `e8a51b19` merged first, a fast-forward): lint, build,
  build:firebase, budget 0; shards 20,709 tests, 20,706 pass, 0 fail, 3 skipped. No contrast baseline held these.
- Item 2, numbers on graphs: listing only, `docs/accessibility/owner-review-2026-12-11/graphs.md`. No graph changed.
- Items 3 and 4: no change. The hidden-text helper change stays held for a person's screen-reader check.

## Standing rule on gates (from the lead, relayed by the watchdog, 2026-12-11 07:42 UTC)

A lane's gates include EVERY `run:` step of `.github/workflows/full-platform-suite.yml`: the four platform shards, the
emulator suites, the rules suite, the release checks and the audits and validations (audit:theme-colors,
audit:answer-acceptance, audit:assignment-authoring-boundary, audit:legacy-assignment-source, validate:authoring-v5,
release:path:verify), not only lint, the builds, the budget and the shards. The shards run in a checkout whose
installed packages match CI's shard job (the root and `functions/` only: no `functions-path-admin/node_modules`). No
clock fakes in emulator suites, and no test that skips itself by the time of day.

This lane missed `audit:theme-colors` once: `6a42aaa5` wrote two `#ffffff` literals in `src/LoginScreen.css` (4 against
a baseline of 2). Fixed in `4c72f240` (the two elements inherit the panel's white; computed colours and measured
contrasts identical, light and dark). This lane's gate script now reads the steps from the workflow file itself
(every `run:` line, the shard step run for 1/4 to 4/4), so a step added to the workflow is run without a change here.
Gate results reported before this rule (lint, builds, budget, shards) were true but narrower; the graph patches
(`local/graphs-prepared`) are re-run under it before the owner's answer.

## 2026-12-11: graph number fixes A, B and C applied (owner's yes, 12:28 UTC)

The owner answered "I approve all of your recommendations" to the lead's question naming A with the edge, B, C and a
further phone fix (checked in the lead's transcript). Spine `6abb336d` merged first (a fast-forward), then two commits:
A and C (`CoordinatePlane.jsx`, `InteractiveGraphWorkspace.jsx`), then B (`GraphDisplay.jsx`). Their `src/` change is
identical to the version gated before the answer (`52cc89aa`). The patch files no longer say "not approved"; the three
review pages carry an update line and keep the rest as the record of what the owner was shown. Still open: the phone
fix for Multiple answers, the older Graphing question and Graph story (built next, its own commit and proof); Graph and
scenario match needs a person to look (not done).

Gates on `7fac7cd9` (every `run:` step of full-platform-suite.yml, 47 steps with the spine's three new ones, CI's
install): all 47 exit 0. Shards 20,782 tests, 20,779 pass, 0 fail, 3 skipped; challenge-finish 643 of 643 (the spine's
clock fix); first-load budget within baseline; theme-colours audit, lint, both builds pass.

## 2026-12-11: the phone fix for the older graph picture (owner's yes, 12:28 UTC)

One commit (`src/GraphDisplay.jsx` and a new test, `tests/platform/graphNumbersOverLines.test.mjs`). The test fails on
the code before, without the edge, and with the numbers drawn over the points. The axis numbers are drawn after
every plotted line, curve and segment, under points and endpoints, with fix A's edge. Proof (before and after, all 47
question types, laptop and phone):
- Shapes, number boxes and click targets: identical on 45 of 45 graphs.
- Text-hidden pictures: identical on 44 of 45. Graph story on a phone differs on 19 pixels of the arrowhead's smoothed
  edge, each by at most 18 of 765, the same on every run.
- Numbers with a line touching their digits: Multiple answers 14 to 0, older Graphing 19 to 0, Graph story 10 to 0.
  The other three types the picture draws are 0 to 0, apart from the axis letter "y" on Graph and scenario match,
  which is unchanged and still waits for a person's look.
- First-load content identical with names masked (sizes −1, −20, −28 bytes).
- Theme-colours audit passes.

Page: `docs/accessibility/owner-review-2026-12-11-phone-fix/index.md`. The owner's yes named three question types; the
fix reaches the six the older picture draws (one drawing order for one part, no per-type condition). The page shows
the other three separately, and the lead holds the merge for the owner's answer on them.
