# From our own accessibility report: three patches

Each applies alone or with the others, in any order, on main `2e9ff54b9` (all three: tree `33ce40e2d62c14c10b6c15252af44dbb263dde99`). They were made on main `e9327740c`. On top of #928's branch, two of them meet it in `accessibility-certification.yml` and in the harness's `fakeFunctions.js`: both sides are kept.

What is missing for each of the 17 points marked "Partially Supports": `docs/handoffs/lanes/accessibility-report-17-points.md`.

| Patch | sha256 | Tree on `e9327740c` |
| --- | --- | --- |
| `A11Y-CERTIFY-SIGN-IN.patch` | `da0a73f7a9cc5b3cd21e389ee51e178c1fd65827cf79ff295323b38b731209cc` | `fe49677f32335b915eaa0e3bd23b84cc4c8248cc` |
| `A11Y-LESSON-NOTES-PDF-TEXT.patch` | `fafba95c3dce89956f18b9179d867ccb2d6c0134248800f33aaa1ecb2b6dc2ae` | `e4bfa99ba707968e9345ebc5104329a28199f393` |
| `A11Y-REPORT-GAPS.patch` | `8a124668ba27b2648862e54a2322970a6b0b07e1a8c973cb20427d4f5291f3d4` | `5704683024b48e2803e11fbda89d40fe0078bd88` |

## 1. `A11Y-CERTIFY-SIGN-IN.patch`: tests only

The automatic run now opens the sign-in screen in six states: student, refused PIN, first time, two PINs that differ, teacher, teacher by email. Each is audited by axe and walked by Tab, on a laptop and a phone; in both themes; under contrast themes; at 200% text, 320 px and text spacing; and for target size.

**It finds nothing to fix.** With two faults planted (pale help text, a box with no name) every state turns red. Two things it does not see: the form that connects a Google account to a student, which the test school cannot reach, and the three sign-in faults a person met (F4, F14, F15a), which #928 fixes and holds with cases of its own.

## 2. `A11Y-LESSON-NOTES-PDF-TEXT.patch`: needs the owner's yes

WCAG 1.1.1, 1.3.1, 1.3.2, 2.4.2, 3.1.1; the footer 1.4.3. A lesson-notes PDF was a picture of each page, so a screen reader was given nothing. The picture stays. Under it now lies the page's text, invisible, in reading order: title, headings, paragraphs, lists, and formulas in the words the app's own screens say. The footer goes from 3.68:1 to 6:1.

| Measured | Before | After |
| --- | --- | --- |
| The same two pages | 673,530 bytes | 696,055 bytes |
| Time to make them | 0.75 to 0.95 s | 0.81 s |
| The file loaded only when notes are made | 7,585 bytes | 12,242 bytes |

No library is added. **Notes already made stay pictures until they are made again.** Read back with Poppler and pypdf and by the test; no screen reader has been tried, and no PDF/UA checker was at hand. A formula an author types inside a sentence is read as typed.

Picture: `pictures/lesson-notes-pdf.png`.

## 3. `A11Y-REPORT-GAPS.patch`: needs the owner's yes

- **RG1**, 2.5.3, Accounts: "Combine with another account…" was called "Combine (student) with another account", so saying what it shows did not press it.
- **RG2**, 2.2.2: eight marks pulsed without end (Live Challenge's dots and low clocks, the graph's endpoint mark, Step Algebra's chosen factor). Each now stops within five seconds and stays drawn.
- **RG3**, 1.3.3, Graphing 2 and Systems Workspace: hints said "purple point" and "green overlap". They now name the point or the region.
- **RG4**, 1.4.1, 1.3.3, 3.3.1, the area model: a wrong cell was shown by a red edge alone. The message now says which ("Check row 1, column 2"), and any math box marked wrong says so to a screen reader.

Pictures: `pictures/area-model-before.png`, `pictures/area-model-after.png`.

## Gates

| Gate | Result |
| --- | --- |
| New browser cases and source checks | red on main, green with the patches |
| Ledger, each patch and all three | exit 0; box (a), each marked as needing the owner's yes |
| First load, all three, as written | sign-in 0, a student's Home -3, a teacher's Home +80 |
| First load, all three, as downloaded | sign-in -2, a student's Home 0 (890 left), a teacher's Home +36 |
| Full `npm run -s test:platform`, all three together | not finished: queued |
