# Printed worksheets as real text: the design

## Before and after

| | Today | With this design (from a trial) |
| --- | --- | --- |
| Search, select or copy the words | No | Yes |
| Read by a screen reader | Nothing | Headings, questions, tables and formulas, in order |
| Print | Soft: an image at 192 dots per inch | Sharp at any size |
| A middle-sized student sheet | 3.78 MB | **0.17 MB** |
| The largest file, a 48-page teacher copy | 14.16 MB | **0.37 MB** |
| Time to make that largest file, on a computer slowed to a quarter | 5 minutes 36 seconds | **About 6 seconds** |
| What the teacher does | Press the button, get a file | The same |

Both columns are the sheets with the worksheet lane's patches 1 to 10, on Chromium. On `main` alone the middle student sheet is 2.41 MB and the largest file 7.59 MB.

For the owner, the lanes lead, the audit and the integrator. Version 2, 23 December 2026 (UTC). **Nothing is built.** The lanes lead accepts way B in principle; the audit and the integrator have not answered yet. Measurements: `docs/handoffs/lanes/worksheet-real-text/measurements.md`.

## Recommendation

**Write the text and lines into the PDF ourselves, reading them off the pages the worksheet already lays out** (way B). The teacher presses the same button and gets the same file download. The page looks the same, prints sharp, can be searched and read aloud, and is about a twentieth of the size.

The worksheet lane keeps deciding what is on the sheet. Only the last step changes: today it photographs each finished page; instead it reads where each word, line and curve sits and writes those into the PDF. Something new on the sheet needs no work here, unless it uses a kind of drawing the reader does not know.

## The three ways

| | A. The browser's own print | **B. Drawn from the laid-out page** | C. Images with hidden text |
| --- | --- | --- | --- |
| What the teacher does | **Different.** A print dialog opens. For a file they must choose "Save as PDF" and check paper and margins | Nothing different: one press, one download | Nothing different |
| "12 pages exported" message | Goes: the page is not told what was printed | Stays | Stays |
| iPad | The print sheet; saving a file from there takes extra steps | A download, as today | A download, as today |
| Chromebook | Depends on the school allowing printing and saving | A download, as today | A download, as today |
| Words and formulas | Real text, sharp | Real text, sharp | Soft image; hidden text on top |
| Graphs | Lines, sharp | Lines, sharp | Soft image |
| Copying or searching a formula | Loose pieces: "2−3" for 2⁻³ | Whole: `2^(-3)` | Whole |
| Page breaks | Ours, if the browser keeps our margins | Ours, unchanged | Ours, unchanged |
| Median student sheet | 0.47 MB | **0.17 MB** | 3.94 MB |
| Screen reader | Tagged by Chromium, but formulas in pieces. Safari not checked | Headings, questions, tables, pictures and formulas tagged, in our order | Can be tagged, over an image |
| First load | Not measured; must be 0 bytes | Not measured; must be 0 bytes | Not measured; must be 0 bytes |
| Our own code | Least | Most: about 8 KB compressed in the trial | Nearly all of B's text code |
| Tests | Only in a browser | The PDF writer in the ordinary suite; the page reader in a browser | As B |

**Why not A.** It is the least code, but it changes what teachers do and hands margins, headers and saving to each browser and school setting. It also cannot make a formula searchable.

**Why not C.** It needs almost all of B's code and still prints soft at today's size.

The iPad and Chromebook rows are general knowledge, not tried.

## How B works

1. The sheet is laid out exactly as today (`buildPages`, the worksheet lane's).
2. A new file reads each finished page: words with their positions, boxes, rules, and the graphs' lines and curves.
3. A second new file writes the PDF: compressed, with only the letters used, and with tags.

**Graphs are lines, not images.** Every grid line, curve, arrow and dot is written as a line or shape, and the numbers and names on it as text. Print shows no dots at any size.

**Older browsers.** Compression needs about Safari 16.4 or Firefox 113. Without it the file is larger but still made.

## Fonts

| Font | For | Source | Licence |
| --- | --- | --- | --- |
| Liberation Sans, regular and bold, version 2.1.5 | Words. Same letter widths as Arial | github.com/liberationfonts | SIL Open Font License 1.1 |
| KaTeX Main, Math, AMS and Size 1 to 4, version 1.1 | Formulas | Already in the app, inside `mathlive` 0.110.0 | SIL Open Font License 1.1 |

- **The licence allows** changing the fonts, putting them in a public repository, serving them with an app, and placing them in documents. It asks for three things: the licence travels with them, they are not sold by themselves, and a changed font does not keep its reserved name.
- **So:** the licence file and both copyright notices sit beside the fonts, and the changed files get names of our own.
- **Size:** about 420 KB on the site, and at most about 240 KB to download if the host compresses them. A sheet fetches only the fonts it uses, and only when a PDF is made.
- **Caching:** they are built into `/assets/`, which `firebase.json` already lets a browser keep for a year. The second PDF fetches nothing.
- **First load:** must be 0 bytes, measured by content on every patch. It is not measured yet, because there is no patch to measure.

**If a font cannot be fetched,** the PDF is still made. Its words are drawn as small sharp pictures by the browser's own fonts, with the real text behind them. Tried with every font missing: all 57 student sheets were made, with a middle size of 0.62 MB, and nothing was missing on the 383 pages compared.

**A character no font has** (∛, or a name in another script) is drawn the same way, with the rest of its word or symbol group. Never a blank box, never a gap. Tried: the first trial lost ten kinds of character, and after this change none of the 383 student pages compared lost anything. **A name in another script is not tried yet.**

A shape the page reader does not know stops the file with a clear message, never a silent gap.

## What a screen reader gets

Tagged text in our own reading order, not only plain text.

| On the page | What is read |
| --- | --- |
| Lesson title, section names | Headings |
| A question | A group: its number, words, parts and choices in order |
| A table | A table, with rows and cells |
| A formula | Words from the app's own Read Aloud speech: "the cube root of the fraction 3 over 4x squared". The trial used MathLive's speech, which was poor |
| A formula, copied or searched | `root(3)((3)/(4x^2))` |
| A graph | Its name, then its numbers and labels. **Today the name is mostly just "Graph"** |
| Borders, repeated headers and footers | Nothing |

**A graph needs a real description, and it can give an answer away.** The app already has a rule for this: while a question is open, a description names the kinds of marks and not where they are (`src/platform/language/graphDescription.js`). I would use that same description, as a patch of its own after the switch. No screen reader has been tried.

## A student sheet never carries an answer

The file holds only what the laid-out student page holds, never the lesson itself. But real text opens two places an image did not have: **a picture's description, and a formula's hidden text.**

- **Pictures:** I listed all 500 descriptions on the 57 student sheets. None gives an answer.
- **Formulas:** the hidden text comes from the same formula that is drawn. I listed every formula command in the 57 student sheets, and none is of the kind that hides something, such as a blank space the size of the answer. A teacher's own lesson could hold one, so the reader must leave out what the page does not show.
- **A test** reads the visible words, the descriptions and the hidden text, and compares them with the page and with the answer key.

## The six exports that fail today

Two answer keys and four teacher copies fail on `main` because a question is taller than a page. That happens while the page is laid out, before any PDF is written, so this design does not mend it. Worksheet 3 does. With it, all six were made in the trial, as real text.

## Worksheet 6, the first PDF

- **The low letters cannot come back this way.** They came from how the photographing tool places letters. Here the position comes from the page itself. In the trial, one lesson with bold formulas had every letter in the same place with the font wait, with half of it, and with none.
- **Half of patch 6 becomes unneeded:** asking for each font's regular weight. **The other half stays:** waiting for fonts before laying out, because line and page breaks are measured with them.
- Patch 6 should still land. It mends what teachers have until this replaces it.

## What I would touch

- `src/platform/resources/assignmentWorksheetPdf.js`: only `dataUrlBytes`, `buildImagePdf`, `generateAssignmentWorksheetPdfBlob` and the import of the photographing tool, plus one `data-` mark in `setFormula`. The worksheet lane has agreed to these.
- `worksheetPageFlow.js`: the unneeded half of `fontsArrived`, last. This is the worksheet lane's file, and I have asked; no answer yet.
- Two new source files, the font files, and a development script that makes them.
- Not touched: the model, the visuals, the lesson notes PDF (which keeps the photographing tool), server functions, rules, `vite.config.js`.

A browser check in CI may need a line under `.github/`. That is the integrator's, so I would ask first.

## Tests, red first

1. The text of every question of all 57 lessons is in the PDF, in order.
2. **The same words can be seen.** The page is drawn from the PDF and its ink compared with the screen. This is needed beside test 1: a fault in my trial made words invisible while a text search still found them.
3. No answer on a student sheet, in the visible words, the descriptions or the hidden text.
4. Page count and page breaks match today's way, sheet by sheet, at the same screen density.
5. A character no font has is drawn, with its text. Cases: ∛ and a made-up name in another script.
6. A font that cannot be fetched still gives a PDF that can be read.
7. The letters of a first PDF sit where those of the second do.
8. The same sheet gives the same file twice.
9. The font files match the MathLive version installed, and the licence file is beside them.

The node suite cannot lay out a page. Tests 1 to 7 need a browser; the suite holds the PDF writer on saved pages, and tests 8 and 9.

## Patches, each to the audit

Nothing starts until the audit says CONFIRMED and the lead has posted the design for the integrator. The first step is then the red tests alone.

1. The PDF writer, its fonts and their licence, used by nothing yet.
2. The page reader and its browser check, used by nothing yet.
3. The switch from images to text, for all three exports. Held for the owner, with pictures.
4. Descriptions for graphs.
5. Clean-up: the image code and the unneeded half of patch 6.

First load is measured by content for each.

## What is not proved

- Only Chromium was tried. Safari, a real iPad, a Chromebook, a printer and a screen reader were not. The lane rig has no Safari engine.
- The trial left two things for the build: letters set slightly too wide where the browser tightens a pair such as "Te", and parts, such as "a." and its question, tagged as separate paragraphs.
- The first load is not measured. No product build was made.
