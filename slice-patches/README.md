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

## Batch two: cut, pictures and bytes still owed

Each stands alone on `3c11bfcef`, changes no word, has its own ledger record (exit 0), and passes its own tests, which fail without the change. **Not ready for audit:** no pictures, no first-load measure and no full suite yet.

| Patch | What a teacher sees change | Row |
| --- | --- | --- |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | Item Analysis shows a dash, not 0%, where nobody has answered. | 38 |
| `STUDENTS-LIST-READS-CLEAR` | Headings on Students no longer touch, and "Establishing baseline" is said once a row. | 155 and 47 |
| `ACTION-CENTER-TABLE` | The Action Center's headings stand over their columns. | 169 |
| `SECURE-EXAMS-BUTTONS` | Boxes and buttons are styled, and Submit stands apart. | 150 |
| `RESPONSE-HISTORY-TIMES` | A response's history shows a date and time a person can read. | teacher first hour P4 |

| Patch | sha256 | Tree on `3c11bfcef` |
| --- | --- | --- |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | `2224b56749325637b3797ccf4ec3f2a59061e36857ee33e6698e212706e9306f` | `686107ef163d93c1a454f077ef797b5a79f02875` |
| `STUDENTS-LIST-READS-CLEAR` | `cf62b610ffe414ef93992b8d3834386f14ade4d4fd2b0aa10b2c7df8afa623c8` | `fbf3bc346e2ffeeb87b97e5470d8ffd9fa88b629` |
| `ACTION-CENTER-TABLE` | `5cc2b7d3df14c977b95cfe37e784acfe72ff5af8e3f5af18171bb80d3529bf1a` | `864f08f66a134190a96e61d7601c6c2fc8fbebe5` |
| `SECURE-EXAMS-BUTTONS` | `97761cb776cec239b2558736b2f21562b2922ac84150b3938c5b18e05bf8915b` | `01324ba4eef9668ab4a0f655cb8afb8d785fb6a2` |
| `RESPONSE-HISTORY-TIMES` | `8f422df265fd62ba4ac7dad4d8fc09a796b71e604548e93091b2ef5fa9dc19a4` | `cb573e7319996057a3104cc728ffed929643e0be` |

`STUDENTS-LIST-READS-CLEAR` is cut on main, on lines 233-236 and 352, clear of form F's line 279. It applies on top of form F's change to that file.
