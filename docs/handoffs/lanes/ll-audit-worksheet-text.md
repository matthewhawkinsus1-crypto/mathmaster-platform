# Audit: printed worksheets as real text

Audits `claude/lane-worksheet-real-text`. Newest first. Made-up data only; every browser run was inside the shared sealed rig, whose `start.sh` ended "proved".

## Verdicts

| What | Commit | sha256 | Base | Tree | Verdict |
| --- | --- | --- | --- | --- | --- |
| `PAPER-1-WRITER.R2.patch`: the writer, cut again | `slice-patches/` on the lane's branch | `64dd7fcb978956751cab3c3c9b134b1cc41052fb36dd8e8f6afb74cb366775eb` | `main` `2e9ff54b9927` | `4fff3dbd169b77f0647a3af66d489c1a4a303e8f` | **TAKE** |
| `PAPER-1-WRITER.patch`: withdrawn by the lane | `slice-patches/` on the lane's branch | `d1921eaaa4466c5d0e161b9232e7d65404c7b1458db09a390529c1a28fc093c3` | `main` `2e9ff54b9927` | `841d2a327cc6bedcad5bcac0002dacb77e92ecee` | **TAKE WITH CHANGES:** one fault to mend. Its full suite was stopped when the patch was withdrawn |
| The PDF writer and its fonts, called by nothing (commits `0e11584`, `723433d`; no patch file yet) | `723433dfe721` | no patch file yet | `main` `e9327740ce0d` | `567778b6bcb159fafa7ec01d142ab5190e98f65a` | **TAKE WITH CHANGES** |
| Design, version 3, same file | `85280679dab8` | `4515eb321df8d32b8e2eecc1fa478a45f6cdf7671a9dfdd550f517fb71f045c2` | `main` `e9327740ce0d` | not a patch | **CONFIRMED,** with four things the patches must show |
| Design, version 2, same file | `bc42c6f` | `59e38c9583dec15d051470cf1f3f96d8d019193da68c0e85a9ff3ffd95f3655a` | `main` `e9327740ce0d` | not a patch | **CONFIRMED WITH GAPS.** The red tests and the PDF writer can start |
| Design, `docs/plans/2026-12-23-worksheet-real-text.md` | `f16ab5f176f8` | `bc55f5b1c8dbcb53a0cedb96a1bf86ed2b2b4a82716b3450bc1ca83010003feb` | `main` `e9327740ce0d` | not a patch | **CONFIRMED WITH GAPS** |

## PAPER-1, second cut (R2): TAKE

The fault is mended as proposed, and nothing else in the writer changed. Nothing calls it yet, so nothing a person sees changes.

| Ran here, on its tree | Result |
| --- | --- |
| sha256, base and tree | as stated |
| Its own tests | 35 of 35 |
| Faults planted by me | **51 of 51 red** |
| Words drawn as pictures, in PDFium, Poppler and pypdf | read back: a Chinese name, a cube root, turned words, a sheet with no font. 300 different letters whole in PDFium |
| The font script, run again from its sources | all 11 font files and `sources.json` byte for byte the same |
| Ledger; lint; build and budget | exit 0; exit 0; within the baseline |
| First load, by content | **0 bytes;** the built site is identical to `main`'s, file for file |
| Server functions | none touched |
| Full platform suite, four shards | 22,200 tests, 22,196 pass, 0 fail, 4 skipped; all four exit 0. (Shard 1: 5,621 and 1 skipped. Shard 2: 5,506. Shard 3: 5,476 and 1 skipped. Shard 4: 5,593 and 2 skipped.) Two of the skipped need the database emulator, and two need old commits this copy does not hold |

**Not run:** `npm run test:rules`, `npm run build:firebase`, the browser workflows, a PDF standard checker. PDFium was used by itself, not inside Chrome.

**Before the switch, from the lane's word and not checked here:** every sheet breaks as today, and the whole-file fallback works. Both are for its next patches.

## PAPER-1, first cut: TAKE WITH CHANGES (withdrawn by the lane)

All five earlier findings were worked on, and four are closed. The fifth has a new fault. Nothing calls the writer yet.

**Must be mended: Chrome's PDF engine cannot find or copy any word drawn as a picture.** Those are words no font has, and every word when no font arrives. PDFium returns nothing for them; Poppler, pypdf and pdfminer are right. The first version did work in PDFium.

- **Cause:** the letters behind a picture use codes from 1 up, in the built-in Helvetica, which has no shapes for codes 1 to 32. PDFium drops them.
- **Mend, tried here:** start at code 33, with 90 letters to a font instead of 250 (`BEHIND`, `behindFor`, `FirstChar`, `LastChar` and `readsAs`). Then PDFium, Poppler and pypdf all read back a Chinese name, a cube root, turned words and a sheet with no font; 300 different letters came back whole in PDFium and Poppler; and its 34 tests still pass.
- **Its own reader cannot see this.** A test should hold that no letter behind a picture uses a code below 33.

Two smaller gaps in its tests: a letter whose place in its font is above 255 is not checked, and the different name tags of the part fonts are not held.

| Ran here, on its tree | Result |
| --- | --- |
| sha256, base and tree | as stated |
| Its own tests | 34 of 34 |
| Faults planted by me, adapted and added to | 51 planted; 49 red, 2 green (above) |
| Ledger; lint; build and budget | exit 0; exit 0 with 2 warnings in a test helper; within the baseline |
| First load, by content | **0 bytes;** the built site is identical to `main`'s, file for file |
| Scales, the page on an error, image pages as a Figure, font tags, no tree given | mended, each seen in a file I wrote with it |
| Full platform suite | stopped, not finished: the patch was withdrawn |

**Not run:** `npm run test:rules`, `npm run build:firebase`, the browser workflows, the script that makes the fonts, a PDF standard checker. PDFium was used by itself, not inside Chrome.

## The first writer (723433dfe721): TAKE WITH CHANGES

Nothing calls it, so nothing a person sees can change yet. The changes are wanted before anything does.

1. **Its tests miss half of the faults I planted:** 36 planted, 17 red, 19 green. The worst: one number in `worksheetPaperFont.js` (`setInt16(50, 1)` made 0) prints **a page of empty boxes, and all 22 tests pass.** The cut-down font itself must be checked, letter by letter, against its source. One green is code no font here uses (letter table format 12). The list is in `ll-audit-worksheet-text/writer-faults.py`.
2. **Words that no font can write read as "nnnn"** in readers that ignore replacement text: pypdf, pdfminer, and Poppler's reading of the tags. If no font arrives, that is the whole sheet. PDFium and Poppler's plain reading are right.
3. **Scales are rounded to three places.** 0.7083333 is written 0.708, which moves the far end of a 980-unit line by 0.33 px.
4. **The error for a word that cannot be drawn does not say which page,** so the caller cannot print only that page as an image.
5. **A page printed as an image is marked as decoration,** so a screen reader passes over it in silence.

Smaller: every font carries the same tag (`WSHEET+`), where the PDF standard asks for different ones; two sheets joined with pypdf and with pdfunite still read correctly. An empty tree throws a TypeError. Table headers will need a Scope, which the tree cannot carry yet.

| Ran here, on its tree | Result |
| --- | --- |
| Its own two test files | 22 of 22 |
| Full platform suite, four shards | 22,181 tests, 22,177 pass, 0 fail, 4 skipped; all four shards exit 0. (Shard 1: 5,522. Shard 2: 5,607. Shard 3: 5,239 and 3 skipped. Shard 4: 5,809 and 1 skipped.) Two of the skipped need the database emulator, and two need old commits that this copy of the repository does not hold |
| `node scripts/switch-ledger.mjs --base e9327740ce0d` | exit 0 |
| `oxlint` on its files | clean |
| Build and first-load budget | within the baseline |
| First load, by content | **0 bytes** on sign-in, student Home and teacher Home; the whole built site is identical to `main`'s, file for file |
| Its PDFs in pypdf (strict), PDFium, Poppler, pdfminer | open and draw; text as said in 2 |
| 70 full pages of words | 0.4 seconds, 99 KB |
| Server functions | none touched |

**Not run:** `npm run test:rules`, `npm run build:firebase`, the browser workflows, `scripts/make-worksheet-fonts.py` (so I have not confirmed that it makes these font files), and any PDF standard checker (none is installed here).

## The design, version 3: CONFIRMED

Six of the seven gaps are answered: the stylesheet, the title's colour, text size and window width, a page that cannot be read, ruled lines, and the hidden places. The seventh, browser tests in CI, is with the integrator. A private frame with styles of its own is a better answer than the one I asked for. This is a verdict on the design as written; I have not run its trial.

**The patches must show four things:**

1. **Why 4 of 171 sheets are a page longer,** before the switch. A cause, not a tolerance.
2. **Density in a second browser engine.** The frame cancels density with a zoom, and that has been tried in Chromium only. Safari and Firefox may treat it differently.
3. **The whole fallback.** "The new way fails altogether" has not been tried. The image it falls back to must come from the same frame, or the title goes white again in the dark theme.
4. **A character no font has, inside a table.** Not tried yet.

For the owner: the title and headings change font.

## The design, version 2: CONFIRMED WITH GAPS

It was pushed two minutes after the first verdict was sent to its lane, and does not mention these gaps, so I take it as written before them. The red tests and the PDF writer can start. The gaps below keep their numbers.

| Gap | In version 2 |
| --- | --- |
| 1. Measured without the site's stylesheet; the headings' font | **Open.** Choose the heading font before the fonts are cut: neither font in its table is the one the headings use in the app |
| 2. The title's colour | **Open** |
| 3. Text size and window width move page breaks | **Open:** its test 4 holds only screen density still |
| 4. Stopping the file | **Half closed.** Missing fonts now fall back to small pictures, tried by the lane. A shape the reader does not know still stops the file |
| 5. Ruled lines | **Open** |
| 6. Hidden places | **Half closed.** Formulas' hidden text is covered. The file's title and properties are not named, nor that answers must come from the stored question |
| 7. Tests that need a browser | **Known to the lane,** which will ask the integrator |

- **Checked:** no formula in the 57 student sheets, with the worksheet lane's patches 1 to 10, uses a command that hides or colours something. `/assets/` is kept a year, as it says. The app's rule for describing an open question's graph is as it says, and using it is right.
- **New, and good:** a test that the words can be seen as well as found, the plan for font licences, and the app's own speech for formulas.
- **One label to mend:** its "Today" column is `main` with ten patches that are not merged. Today's middle student sheet is 2.41 MB by its own figures, not 3.78 MB. The note under the table says so; the owner may read only the table.
- **Not checked by me:** the font licences, its times, and its trial of missing fonts.

## The design, version 1: CONFIRMED WITH GAPS

**Way B, drawing the text from the laid-out page, is the right one.** The teacher keeps one press and one download. Way A would be a real change for a teacher: a print dialog opens, and a file needs "Save as PDF" chosen in it.

I printed today's pages the way A would. In the order a reader copies them, 1,748 questions over the 163 sheets had part of a formula outside their own question. In the tag order they never did.

Seven gaps, to close in the patches:

1. **It was measured without the site's stylesheet, and that changes the sheet.** Without it I get the lane's `main` numbers exactly (761, 868 and 573 pages; 57 student sheets made). With it, as in the app: 751, 902 and 627 pages, and 55 student sheets made. The stylesheet gives every word 0.18 px of letter spacing, sets other line heights, and puts the title and section headings in **the device's own font** at medium weight, squeezed. That font cannot be put in the file and the design does not mention it. Measure again with the stylesheet. Either the reader copies the spacing and the headings change font, or the sheet names its own heading font. Both are visible, so both go to the owner with pictures.
2. **The title takes its colour from the theme.** In the dark theme it prints almost white on white today (see Polish notes). A faithful reader would copy that. The sheet must set its own colour.
3. **Page breaks also move with browser text size and window width,** not only screen density. One lesson goes from 13 to 15 pages at 200% text. Test 3 must hold all four still, and say so.
4. **"Stops the file with a clear message" is worse than today for a teacher before class.** Today's way draws anything the page shows. Keep the page images as the fallback for a drawing the reader does not know, or fonts that do not load. Patch 4, which removes them, should wait until the new way has been used for real.
5. **Ruled lines.** The code asks for ruled lines in the work boxes, and today's PDF prints the boxes empty, because the photographing tool drops them. The new way must choose. If lines appear, that is a visible change for the owner.
6. **Hidden places.** Tests must also read the PDF's title and properties and the spoken words of formulas, and must take the answers from the stored question, not from the sheet's own model: today's five leaks are in the model itself. The properties should hold the assignment's title and the language, nothing about the student.
7. **Tests 1 to 6 need a browser, so they guard nothing until CI runs them.** That needs the integrator's go-ahead for `.github/`. Until then, each patch must say they were run by hand.

What I checked of its claims:

- **"A formula copies whole" holds** in PDFium (the engine in Chrome) and Poppler, on a small file I made: both gave `2^(-3)`, and PDFium found it by search. pdfminer did not. So it should not be promised for every reader.
- **First load:** 0 bytes is likely, since the renderer is already fetched on demand. Not measured: nothing is built.
- **Not checked by either of us:** Safari, a real iPad or Chromebook, a printer, a screen reader. I would ask for one real iPad and one real Chromebook before the switch goes live.

## Baseline: `main` at `e9327740ce0d`

57 lessons, one made-up student, the site's stylesheets loaded, screen density 1, window 1280 wide.

| | Made | Refused | Pages | Size, all | Size, median | Size, largest | Text extracted |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Student sheet | 55 | 2 | 751 | 145.6 MB | 2.29 MB | 5.91 MB | 0 characters |
| Teacher copy | 53 | 4 | 902 | 188.1 MB | 3.19 MB | 7.62 MB | 0 characters |
| Answer key | 55 | 2 | 627 | 168.5 MB | 2.90 MB | 6.21 MB | 0 characters |

- **Refused:** "taller than one printable page". Both Graphing Inequalities in Two Variables lessons (teacher copy) and both Systems of Linear Inequalities lessons (all three). The worksheet lane's patch 3 is for this.
- **Answers on today's student sheets: 5 questions,** all number lines, the five the worksheet lane found. With its patches 1 to 10 all five are gone (tree `057eba053ea3`, rebuilt here; every tree on the way matched its README where one is given for this base).
- **Correction.** I first reported a sixth, `Algebra2_Honors_Thanksgiving_Packet`, Classwork 3. That was wrong: the question itself states the inequality. My checker missed it because it kept the `$` signs around formulas. The build lane caught it.
- To save time, the other pages are left out of the document while each is photographed. For one 28-page lesson, all three files were byte for byte the same without that.

## The checker

`ll-audit-worksheet-text/`: `models.mjs` builds the sheets, `print.mjs` prints them, `check.py` reads the PDFs back and exits 1 on any failure. It reads each file three ways (copy order, position, tags) and checks order, words, formulas and leaks.

- **Tried on a control,** the laid-out pages printed as text by the browser. In tag order:

| Control | Read | Questions out of order or lost | Leaks | Other lines reported |
| --- | --- | --- | --- | --- |
| `main`, student sheets | 55 | 0 | the 5 known | 0 |
| Patches 1 to 10, student sheets | 57 | 0 | 0 | 0 |
| Patches 1 to 10, answer keys | 57 | 0 | not asked of a key | 11 |

- **The 11 are not faults.** The key prints a number or formula in better form than its model holds: 15.75 for 63/4, for example. The teacher copies were last run before the rule for colons (below) and are not in the table.
- **It now knows** the worksheet lane's question parts and "Question · continued", that its compact key leaves the parts out, that a colon after a question mark is not printed, that one choice among several shown is not a leak, and that "minus", or "less than 600" for a printed "< 600", in a spoken formula is not one either. A scenario that repeats the prompt is expected once.
- **Planted after those changes, each caught:** an answer in plain sight, in white, at 1 px, and in a picture's description; a short answer (49); the words "Teacher use only"; a word dropped; a question dropped; two questions swapped.
- **Exit code:** the control always exits 1, because the browser's own print puts formulas out of place in copy order. A real-text PDF should exit 0 on student sheets.
- **Known limits:** answers under five characters are caught only as letters or digits the sheet should not have, and digits not at all beside a graph.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any worksheet PDF made while the app is in its dark theme | The sheet's title prints almost white on white paper | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `pageNode`: the `h1` sets no colour, so `src/index.css` line 93 gives it the theme's | built-in lesson L1_nth_Roots, "Sample Student" |
| Any worksheet PDF, page 1 | The title is squeezed: its letters nearly touch | no | student, teacher | same `h1`; `src/index.css` line 102 sets -1.68 px spacing, meant for a much larger title | same |
| Some worksheet PDFs, for example L1_nth_Roots, foot of page 1 | A section heading ("Classwork") alone above an empty space. The worksheet lane's patch 3 is for this | yes | student, teacher | same file, `buildPages` | same |
| Worksheet PDFs, the boxes for work | Boxes are empty; the code asks for ruled lines | no | student, teacher | same file, `linedWorkspace` | same |
| Student sheet of T1_L3 Modeling and Solving Linear Inequalities, Practice 2 | "<=" printed instead of "≤", and the same inequality given twice, as "Equation" and "Inequality" | yes | student, teacher | `assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion`. Seen on `main`; not checked with the worksheet lane's patches | same |
