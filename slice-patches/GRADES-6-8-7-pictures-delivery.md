# GRADES-6-8-7-pictures: delivery note

Five new kinds of picture, and 24 questions that named one and drew none. **Off as shipped**, behind the switch the data displays have (`PATH_DATA_DISPLAYS`). It adds no switch. The questions are drafts, in neither bank.

- **Base:** patch 6 (`6ce47b5af6f8`). Lands after it.
- **Head:** `d31e239a7015`; **tree:** `f502911ad4b8`. `git am` on the base gives the same tree.
- **sha256:** `0a67ab4b7f899fabe8dc0a7940c34dcc6b94af2fc57a331ce07b3007b9143599`.

## Recut on 25 December: these facts replace the ones below

- **Base:** patch 6 of this recut, tree `4847f2ceaf02`, on `main` `ec2d0ec5700a`.
- **sha256:** `3817649073daedd3a9dce1da91b4131a4c6cc4fafc33348810ea2e638cb7f560`.
- **End tree:** `8fc2200385c22762dc30cc76f41cb0d591161053`. `git am` on the base gives the same tree. 2 commits.
- `main` changed 12 of the questions these drafts replace, so those 12 drafts have a higher version.
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## What a student sees, once it is on

| Picture | Questions | How it is read |
|---|---|---|
| Set diagram | 6.2A (3), 7.2 (3), 8.2A (3) | "Which region of the diagram does 7/16 belong in?" Boxes inside boxes, each with its name and a letter. The letters move, so no letter is always right. |
| Number line | 6.2C (2), 6.3D, 6.4F `ten-percent`, 8.2B | The points have no numbers. In `ten-percent` only 0 and 1 are printed. |
| Shaded grid or strip | 6.4E (2), 6.4F (2), 6.5C | The student counts the shaded parts. |
| Chips | 6.3C `zero-pairs` | Plus chips over minus chips, so pairs line up. |
| Squares on a right triangle | 8.6C (4) | Areas in the squares, one missing. Always the same shape, marked "Not to scale", so nothing can be measured off it. |

The regions and points are P, Q, R and S, not A to D: the app letters the choices A to D itself (seen in dark mode, and on a picked choice), and "B: Region C" would confuse a student.

7.2 `fraction-region`, the worst of the 54, said "the same nested-set diagram" with no diagram. It now stands alone.

## What the server refuses

A picture that cannot be read: a point off the line or between two marks, points that touch, more than 21 marks, two sets with one letter, more shaded parts than parts, more than 10 chips of a kind, two unknowns on one triangle, or areas that do not make a right triangle. Each kind of picture and data display sends its own parts only, so the missing area cannot ride along under another kind's name.

## Recut after audit ten (24 December)

- **Points half a mark apart** (7.7 and 8.2) were refused because of computer rounding. They are now drawn, and tested at every tenth.
- **Names by kind.** A name that belongs to another kind could be sent. Now it cannot, for all 11 kinds.
- **Explanations.** A new check holds each version's explanation to its own keyed answer.
- Five more planted faults, all caught.

## Recut after audit eight (24 December)

- **Words cut off with large text.** The audit saw two, both on patch 6's questions. Measuring every word at five widths and four text sizes found them on about 14 displays, most of them patch 2's. Axis titles now wrap, bar names take the levels they need, and the bars stop short of the edge so the last name fits. **The fix is here and not in patch 6**, because patch 2 holds the drawing code and this patch moves it.
- **The screen reader's table** now has to lead to the same answer as the picture, on 40 draws of all 24 questions.
- **Lettered points** must be a tenth of the line apart. None of 3,000 draws of each number line question is refused.
- Ten more planted faults, the audit's two among them: all caught.

## What changed in shared code

The colors, the label, the line wrap and the number line moved from `DataDisplay.jsx` to `displayParts.jsx`, so both drawings use one copy. The data displays' own test passes unchanged.

## What ran

- **Answers:** 40 draws of each, worked out from the picture as sent and marked by the My Math Path grader, with 2 or more wrong answers each time (3 or more for a number).
- **The picture:** measured off the drawing at four widths and four text sizes. Each letter is in its own box, each point is where the printed numbers say, shaded parts are counted, squares are square. No words touch or leave the picture.
- **Planted faults:** 40. The first run missed 2. The test now catches all 40.
- **On screen:** all 24 at 1366 wide; at least one of each kind at 390 and 320, in dark mode, in a contrast theme, and with 150% text. Not tried with a real screen reader.
- **Off build:** all 783 files are byte for byte patch 5's.
- **Lint**, the **switch ledger** and the **first-load budget:** pass.
- **Full platform suite:** 22,317 tests: 22,315 pass, 0 fail, 2 skipped (run at `d31e239a7015`).

## Turning it on

With the other data displays, by the steps on the lane page. Deploy Functions and Hosting before anything is published.
