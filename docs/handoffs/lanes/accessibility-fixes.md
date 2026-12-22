# Lane: accessibility fixes

**Where it stands:** eleven patches and one of tests are cut and gated (`accessibility-fixes/delivery.md`, with pictures). Each needs the owner's own yes.
Nothing is applied to main. They are held for audit eight. The owner's one-page draft is `accessibility-fixes/accessibility-statement-draft.md`.

Branch `claude/lane-accessibility-fixes`, base `main` `d542afea7b2f`. The accessibility review
(`claude/lane-review-accessibility`, `docs/handoffs/lanes/review-accessibility.md`) finds; this lane fixes.

## Duplicate check, before any fix (22 December 2026)

The review's own probes, run on `d542afea7b2f`: all seven still fail (F1, F2, F3, F4, F5, F8, F21). For the rest,
`src/` differs from the reviewed commit in six files, none at a line the review names. **Nothing in the list has been fixed on `main`.** The view branches were read
at `student-view-frame` `b199454be`, `-screens` `d73d6f775`, `-question-frame` `e3c67fb75`, `teacher-view-standard` `78350547c`.

### Already has a patch, waiting for the owner or an audit: not mine

| Finding | Held by |
| --- | --- |
| F21, F22, F27, F32, F33, F34, F35 (the STAAR screen's colour choices) | the review's three `STAAR-COLOUR-CHOICES-*` patches |
| F30 (STAAR References runs off a short window) | the review's `STAAR-REFERENCES-WINDOW-FITS` |
| F28 (graph lines on a dark page), F36 (a used tile's fade) | the owner's decisions 2 and 3 on the review's owner sheet; no patch until answered |

### Goes to another lane as a finding

| Finding | To | Why |
| --- | --- | --- |
| F9 (the "Exit ticket is open" notice over the exit ticket) | `claude/lane-polish-fixes` | it is already sizing the same notice for the Warm-Up, in the same file (`useTimedSectionReminders.js`) |
| F26 (206 of 384 px left at 200%) | `claude/lane-teacher-view-standard` | only the new teacher view, only its files |

### Mine: still true for a current user

"New view" says whether the new student or teacher view would remove it. In no case is the fix thrown away.

| Finding | WCAG 2.1 | New view |
| --- | --- | --- |
| F5 one arrow key in "Choose a question" leaves the question | 3.2.2 | keeps it: the new question frame draws today's strip |
| F3 "Not yet. Try again." under the button (My Math Path) | 3.3.1 in effect | keeps the same player |
| F4 a failed sign-in is off the screen at 200% | 3.3.1 in effect | sign-in is not in either view |
| F6 a laptop at 200% gets the sideways-phone layout | 1.4.4 | keeps it ("a phone on its side: today's order") |
| F23 a teacher's first visit to a screen loses the page and the focus | 2.4.3, 4.1.3 | both teacher views have it |
| F7 a student's gradebook details: focus lost | 2.4.3 | the new view draws the same table |
| F13, F14, F25, F24 focus lost: after a secure test, email sign-in, STAAR References, end of a Live Challenge | 2.4.3, 4.1.3 | none touched |
| F1 the math box's focus ring, 1.62:1 | 1.4.11, 2.4.7 | the same box |
| F8 Pre-Flight's Close, 1:1 | 2.4.7 | the same dialog |
| F12 the ring on Live Challenge's "Read aloud", 2.73:1 | 1.4.11 | none |
| F2 the edge of a text box, 1.37:1 | 1.4.11 | the same boxes |
| F29 "Not quite…", 4.05:1 | 1.4.3 | the same message; the STAAR patch covers only the STAAR screen |
| F10 Live Challenge's last seconds are not spoken | 4.1.3 | none |
| F15 which field is wrong (PINs, Pre-Flight) | 3.3.1, 1.3.1 | the same screens |
| F16, F17, F18 gradebook rows, filters, 17 buttons named "Why" | 1.3.1, 4.1.3, 2.4.6 | the same screens |
| F20 skills on the path are not headings | 1.3.1 | My Math Path is a later slice; one element, small |
| F19 sidebar names cut with wider spacing | 1.4.12 | classic teacher view only, which stays for now; one line |
| F11 a dot that pulses without end | 2.2.2 | none |
| F31 STAAR, sideways phone: layers in the wrong order | none failed | last, if there is time |

Raised by the question-frame lane as true in **both** student views, and not in the review; taken here too:

- G1. A question in steps, after "Next step": the keyboard focus is nowhere (2.4.3).
- G2. Graph a line and step by step: focus starts on Hint, not on the work (no criterion failed).

## Added after the check: the review's seventh part (22 December 2026, 16:13 UTC)

- **F38** (My Math Path, high contrast): nobody holds it. Fixed here, patch K. The letters A to D turned out to be lost for **every** student in the light theme.
- **F37** ("Larger text" enlarges the buttons but not the question, and the support report still says it was provided): nobody holds it. **Not fixed.**
  It changes the size of nearly every student screen for every student marked inclusion, and the secure test and the report with it. It is a piece of work of
  its own, and it touches files the question-frame lane is moving. The lead's call: who, and when.

## What became of each finding

| Patch | Findings |
| --- | --- |
| A | F4, F14, F15 (PINs) |
| B | F5 |
| C | F3, F20 |
| D | F7, F16, F17 |
| E | F19, F23 |
| F | F8, F15 (Pre-Flight), F18 |
| G | F10, F11, F12, F24 |
| H | F13, F25, G1 |
| I | F1, F2, F29 |
| J | F6, the cut word only |
| K | F38 |
| Not done | F6's lack of room (to the question-frame lane, whose layout it is); F31 and G2 (no criterion failed; below); F37 (above) |

## Polish notes (raised only)

- F31, STAAR on a sideways phone: layers in the wrong order. G2, "Graph a line" and step by step: the keyboard starts on Hint, not on the work.
- From Home, a card that opens a teacher's screen still shows the full-page wait the first time. Patch E covers the navigation, not those.
- Text boxes in a dialog drawn outside the page's root are not reached by the rule for box edges (patch I). They were not measured.
- High contrast in an assignment sets the edges of boxes to black in both themes (`App.css`), which would be lost on a dark page. Read in the code, not measured.
- The ring that the math box's wrapper cut off (F1) was found by looking at a picture: the first measurement had passed it. Other controls inside a box that cuts
  off what leaves it were not swept for the same fault.
- In the last seconds of a Live Challenge round the clock pulses for up to 10 seconds. Reduced motion stops it.
