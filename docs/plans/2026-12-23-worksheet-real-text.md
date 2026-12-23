# Printed worksheets as real text: the design

For the lanes lead and the audit, 23 December 2026 (UTC). **Nothing is built.** Measurements: `docs/handoffs/lanes/worksheet-real-text/measurements.md`.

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
| First load | 0 bytes expected | 0 bytes expected | 0 bytes expected |
| Our own code | Least | Most: about 8 KB compressed in the trial | Nearly all of B's text code |
| Tests | Only in a browser | The PDF writer in the ordinary suite; the page reader in a browser | As B |

**Why not A.** It is the least code, but it changes what teachers do and hands margins, headers and saving to each browser and school setting. It also cannot make a formula searchable.

**Why not C.** It needs almost all of B's code and still prints soft at today's size.

The iPad and Chromebook rows are general knowledge, not tried.

## How B works

1. The sheet is laid out exactly as today (`buildPages`, the worksheet lane's).
2. A new file reads each finished page: words with their positions, boxes, rules, and the graphs' lines and curves.
3. A second new file writes the PDF: compressed, with only the letters used, and with tags.

**Fonts.** A PDF must carry its fonts. The formulas use the ones MathLive already ships, turned at development time into the form a PDF accepts. For words, a cut-down Liberation Sans, which has the same letter widths as Arial, under another name as its licence asks. About 85 KB compressed for the words and up to 155 KB for the formulas, fetched only when someone makes a PDF. **These would be new files in the repository; no new library.**

**A character the fonts lack** (∛, or a name in another script) is drawn as a small sharp picture from the device's own font, with its real text behind it. A character is never dropped. Anything else the reader does not know stops the file with a clear message, never a silent gap.

**Formulas** carry two things: text for copying and searching, and spoken words from MathLive.

**Reading order** is the page's own order. Question borders and repeated page headers and footers are marked as decoration.

**Older browsers.** Compression needs about Safari 16.4 or Firefox 113. Without it the file is larger but still made.

## A student sheet never carries an answer

The file holds only what the laid-out student page holds, never the lesson itself. But real text opens two places an image did not have: **a picture's description, and a formula's hidden text.** In the trial I listed all 500 picture descriptions on the 57 student sheets, and none gives an answer. A test will read those two places as well as the visible words.

## Worksheet 6, the first PDF

- **The low letters cannot come back this way.** They came from how the photographing tool places letters. Here the position comes from the page itself. In the trial, one lesson with bold formulas had every letter in the same place with the font wait, with half of it, and with none.
- **Half of patch 6 becomes unneeded:** asking for each font's regular weight. **The other half stays:** waiting for fonts before laying out, because line and page breaks are measured with them.
- Patch 6 should still land. It mends what teachers have until this replaces it.

## What I would touch

- `src/platform/resources/assignmentWorksheetPdf.js`: only `dataUrlBytes`, `buildImagePdf`, `generateAssignmentWorksheetPdfBlob` and the import of the photographing tool, plus one `data-` mark in `setFormula`. The worksheet lane has agreed to these.
- `worksheetPageFlow.js`: the unneeded half of `fontsArrived`, last. This is the worksheet lane's file, and I have not asked it yet.
- Two new source files, the font files, and a development script that makes them.
- Not touched: the model, the visuals, the lesson notes PDF (which keeps the photographing tool), server functions, rules, `vite.config.js`.

A browser check in CI may need a line under `.github/`. That is the integrator's, so I would ask first.

## Tests, red first

1. The text of every question of all 57 lessons is in the PDF, in order.
2. No answer on a student sheet, in the visible words, the picture descriptions or the formulas' hidden text.
3. Page count and page breaks match today's way, sheet by sheet, at the same screen density.
4. Every character is drawn or has its small picture; a made-up name in another script is one case.
5. The letters of a first PDF sit where those of the second do.
6. Pages match the screen within a small tolerance.
7. The same sheet gives the same file twice.
8. The font files match the MathLive version installed.

The node suite cannot lay out a page. Tests 1 to 6 need a browser; the suite holds the PDF writer on saved pages.

## Patches, each to the audit

1. The PDF writer and its fonts, used by nothing yet.
2. The page reader and its browser check, used by nothing yet.
3. The switch from images to text, for all three exports. Held for the owner, with pictures.
4. Clean-up: the image code and the unneeded half of patch 6.

First load is measured by content for each.

## What is not proved

- Only Chromium was tried. Safari, a real iPad, a Chromebook, a printer and a screen reader were not. The lane rig has no Safari engine.
- The trial left two things for the build: letters set slightly too wide where the browser tightens a pair such as "Te", and parts, such as "a." and its question, tagged as separate paragraphs.
- 0 bytes on the first load is what the structure should give. No product build was made.

## Questions for the lead

1. Is way B accepted?
2. Are the new font files acceptable, about 420 KB in the repository?
3. If the owner prefers a print dialog after all, way A is far smaller. I would not choose it.
