# Polish fixes

- **State:** three fixes made and tested, waiting for audit and for the owner's yes. Nothing is merged. This lane now waits for the lead before fixing anything else.
- **Where:** `slice-patches/`, three patches on main `d542afea7b2f`. Their notes, pictures and numbers are in `slice-patches/README.md`.
- **All three were reproduced first, and all three were as reported.**

## 1. The calculator's keys

- **Why:** the keypad is drawn four keys to a row. The scientific calculator put seven keys above the numbers, so every key after them slipped by one.
- **Where it shows:** at every width, on the scientific calculator, and wherever a "graphing" setting shows this keypad. That is ordinary assignments, STAAR practice and My Math Path.
- **Also found:** the square root calculator had ÷ × − + down the left side. It is fixed in the same patch.
- **Do live students meet it?** Yes. Any student whose support plan has "Calculator" gets the scientific one on every question, and so does anyone on a question set to it.
- **Unchanged:** the keys each calculator has, the basic calculator, and grades 6 and 7, which get none.
- **Left alone:** the basic and square root calculators still have "=" by itself on the last row (row 16 of the walk).

## 2. "Open full student record"

- **Which view, which pages:** both teacher views, and every page that opens a student's panel.
- **Why:** the button set a filter in the Gradebook. The student list never reads that filter, so it did not know whose record to open.
- **Now:** the record opens on Overview, with the name in view. If another class is chosen, the student's own class is chosen. If an assignment's window is behind the panel, it closes.
- **Is the record screen behind a switch?** No. It is the screen the row's own "Open" button shows today.

## 3. Example names

The boxes in four files now show made-up names: `src/SignInAccess.jsx:326-327`, `src/components/admin/PastedRosterDialog.jsx:193`, `src/ClassroomManagerV2.jsx:747` and `src/components/teacher/FamilyMessageCreator.jsx:303`.

These are not example text in a box, so they are reported and not changed:

| Where | What is there |
| --- | --- |
| `functions/shared/rolePolicy.mjs:26`, `functions/shared/rolePolicyIdentity.cjs:7` | A real address, and a working setting: the root administrator. Changing it would change who the root administrator is. |
| `src/demo/demoExperienceData.js:7-8` | A real-looking teacher name and address in the demo |
| `src/demo/demoExperienceData.js:24, 31, 38, 45, 52, 59, 66` | Real-looking student names in the demo |
| `src/components/teacher/DisciplineTracker.jsx:610` | A real-looking doctor's name, as an example in a label people see |
| `functions/shared/questionFamiliesMatrices.mjs:237, 244` | Two real-looking teacher names in a word problem |
| `src/components/rewards/ClassRewardRequestsPanel.jsx:29`, `src/components/admin/ClassesAdmin.jsx:15`, `src/classroomRosterMatching.js:106` | A real-looking name in a comment; nobody using the product sees it |
| `functions/shared/studentIdentity.mjs:20, 161, 227`, `functions/shared/studentAccountMerge.mjs:379`, `functions/shared/classModel.mjs:5`, `functions/shared/familyOutreach.mjs:94, 411, 423` | The same, in comments |
| `src/LoginScreen.jsx:307`, `src/SignInAccess.jsx:603` | General example addresses that name nobody |

Some test files hold real-looking names too. They were not part of this.

## Sized, not built: the walk's top three

"New student view" below means what is written on its own branches today. None of it is on main, and all of it is behind a switch that is off.

### (a) The yellow Warm-Up band covers Previous, the question list and Next

- **Files:** `src/app/student/studentShellViews.jsx:183-189` (the band), `src/App.css:1263-1270` (the navigator).
- **Cause:** both stick to the top of the page at almost the same height (39 and 45 pixels down). The band is about 49 pixels tall and drawn in front, so it covers the navigator. The page's own reckoning of what is pinned does not count the band.
- **Does the new student view remove it?** Partly. The question frame (slice 5) hides the band on screens at least 1200 pixels wide with normal text, and in its full view. Its middle size, such as a 1024 pixel tablet, keeps the band. Slice 5 is not gated yet.
- **Smallest fix:** one style rule, so the band scrolls away with the page on the assignment screen instead of sticking. The navigator already shows the time left. On a phone the band is already hidden there. One file, plus a browser check that Next can be pressed after scrolling.

### (b) "Warm-Up is active" appears inside the Warm-Up

- **Files:** `src/app/student/useTimedSectionReminders.js:145-155`, `src/App.jsx` (to hand it the "close" function), `src/ui/Toast.jsx` (which already has one).
- **Cause:** checked in the app. The pop-up is not raised inside the Warm-Up. Home raises it, it stays ten seconds, and a student who presses Start Warm-Up carries it in with them. Twelve seconds later it was gone.
- **Does the new student view remove it?** No. Neither its Home nor its question frame touches this pop-up.
- **Smallest fix:** remember the pop-up's number and close it when that Warm-Up is opened. Two source files and a browser check. It does not stop Home saying it twice; leaving the pop-up out on Home would, and that is a separate choice.
- **Also there:** the pop-up tells students the time left even when their support plan hides countdowns (row 5 of the walk). The same few lines could respect it.

### (c) The tool bar and the task card cut off the question

- **Files:** `src/App.css:852-865` (task card), `src/App.css:2652-2671` (tool bar). They are drawn in `src/components/student/MobileViewportContainer.jsx:589` and `:653`.
- **Cause:** both float over the question and are not as wide as what they cover. Measured at 1366 by 768: the work is 1044 pixels wide and the tool bar 900, so 72 pixels of the question show on each side of the bar. The task card's box is full width, but its background fades out, so words slide through it.
- **Does the new student view remove it?** Yes on screens at least 1200 pixels wide: slice 5 puts the task and the tools in columns beside the work. Narrower laptops and tablets keep today's bars.
- **Smallest fix:** styles only: let the bar be as wide as the work, and give both a solid background. That ends the half-cut words. It does not give space back: at 768 pixels tall the pinned parts still take about half the screen. Not pinning the task card on short screens would, and that is a design choice for the owner.

**If only one is wanted now:** (a). It is the smallest, it happens at the start of every class, and it hides the way to the next question.
