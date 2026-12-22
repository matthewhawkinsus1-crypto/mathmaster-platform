# Polish fixes, teacher data screens

**Not ready for audit yet (2026-12-22):** the full platform suite is still running on the two patches together. Its counts go here when it ends.

**Each patch changes what teachers see today, so each needs the owner's own yes, by number, before it merges** (box (a) in the switch ledger). None has a switch. Cut on main `3c11bfcefb1f3108f362378d71496c258b475c64`; each applies there alone with `git am`.

| Patch | What a teacher sees change | Walk row |
| --- | --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | TEKS & Mastery opens on the course of the class chosen; before, always on Algebra I. | 4 (behaviour) |
| `TEKS-SCREEN-BUTTONS` | Its exports and views look like the rest of the product, and "All classes" no longer stands under a class already chosen. | 4 (looks, and the list) |
| `TEKS-ROW-4-BOTH` | The two together. | 4 |

No word changes in either. The wording half of row 4 will be its own patch.

| Patch | sha256 | Tree on `3c11bfcef` |
| --- | --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | `c925ea7b4a2e48a50712e8755b204bcac04fbab338da2a12f114ef992d7ef1a1` | `f2f2896e343bc3707f30f3efd6001654ec6ecba7` |
| `TEKS-SCREEN-BUTTONS` | `7488b32776680dc585b07d28527d9e5db49feccc90e8c908019f8f91d61378d6` | `7d35d54f8074f5498d554d6cf2df650f9a894b93` |
| `TEKS-ROW-4-BOTH` | `3b735268903219a7eccab4e3e7048a9a0753b76934bc088951cc2aabf67b93fb` | `db28f56f7772505f1bdc7571135c1ed18c95ee0f` |

**If both are wanted, use `TEKS-ROW-4-BOTH`.** The product files of the two merge without a conflict. Both add the same ledger file, `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`, and there the second one conflicts.

**Server functions:** none. No functions deploy, no rules, nothing under `.github/`.

## The lines touched in `src/TexasStandardsDashboard.jsx`, as numbered on main

| Patch | Lines |
| --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | after 25; 155-163; after 183; 221-225; 230-231. New file `src/platform/mastery/teksScreenCourse.js` |
| `TEKS-SCREEN-BUTTONS` | 150; after 167; 346-349; 363-369 |

- **STAAR wording lane (342 and 358):** neither line is touched.
- **Goal setting `E3`:** meets `TEKS-SCREEN-BUTTONS` at the line that draws the views (363). `E3` keeps its own list there; its button takes the new look when it is re-cut.
- **Teacher view `P20`:** its lines (354-358) are not changed, but they sit close to 349 and 363. Check it still applies.

## What ran

The full platform suite: still running, no result yet.

| Check | Result |
| --- | --- |
| The new tests, on each patch | `teksScreenOpensOnCourse` 6 of 6; `teksScreenControls` 3 of 3 |
| The same tests with the change taken out | Red: 3 of 6, and 3 of 3. The other 3 of the 6 test the new rule file itself and are red under the mutants below |
| Planted faults | 8 for the course and 5 for the buttons, plus the shared button class made 20px tall: every one red |
| Switch ledger | Exit 0 for each patch and for both together |
| Build and first-load check | Exit 0 for each patch |

| First load, by content with file names held still | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| Main | 135,287 | 697,343 | 807,538 |
| Each patch | 0 more | 0 more | 0 more |

No first-load file's content changed.

**One expectation moved**, in `tests/platform/accessibilityNamedControls.test.mjs`. It pinned the views and the class list to an inline height of 24px. They wear shared classes now, so the test reads the height from the stylesheet and still asks for 24px or more. The reason is beside it.

## Pictures

The made-up school of `tests/browser/teacherWorkflow`, signed in as its teacher, today's teacher view, 1366 by 768: TEKS & Mastery from the side menu, then "Algebra II — Period 3" in the class bar.

**TEKS-OPENS-ON-CLASS-COURSE**

![Before, an Algebra II class opened on Algebra I; after, on Algebra II](pictures/teks-opens-on-class-course.jpg)

**TEKS-SCREEN-BUTTONS**

![Before, grey browser buttons and an All classes list; after, the product's own buttons and no list](pictures/teks-screen-buttons.jpg)

Also opened with `TEKS-SCREEN-BUTTONS`: all classes at 1366, dark at 1366, and a phone at 390 by 844. Nothing scrolls sideways. The six views stay on one line at 1366; my first cut dropped the last one to a second line, and that was corrected. Dark and phone were opened before that correction, which only made the buttons smaller.

## For the owner and the audit

- **The demo school's Algebra II class has no Algebra II work.** With the course patch its page reads "0 Algebra II question records" and an empty matrix. Before, it showed the Algebra I work those students have. A demo needs made-up Algebra II work.
- **TEKS Pathway:** for Algebra I it used to start at an Algebra II standard. It now starts at an Algebra I one.
- **Several classes at once:** it opens on Algebra I if any of them teaches it, as today.

## Not run

- The new teacher view was not opened with these patches. It uses the same screen.
- The browser accessibility scenes of this screen (`teacher-teks`).
