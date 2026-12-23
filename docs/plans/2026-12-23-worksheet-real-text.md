# Printed worksheets as real text: the design

## Before and after

| | Today on `main` | Today, with ten worksheet patches not yet merged | With this design (a trial, on those ten patches) |
| --- | --- | --- | --- |
| Search, select or copy the words | No | No | Yes |
| Read by a screen reader | Nothing | Nothing | Headings, questions, tables and formulas, in order |
| Print | Soft: an image at 192 dots per inch | The same | Sharp at any size |
| A middle-sized student sheet | 2.29 MB, 12 pages | 3.80 MB, 18 pages | **0.15 MB**, 18 pages |
| The largest file | 7.62 MB | 14.48 MB | **0.44 MB** |
| Time to make a long teacher copy, on a computer slowed to a quarter | 158 seconds for 39 pages | 336 seconds for 48 pages | **7 seconds** for 52 pages |
| What the teacher does | Press the button, get a file | The same | The same |

The ten patches print more of each question, so their sheets are longer. Compare the last two columns with each other.

**One visible change needs the owner's yes: the title and the section headings change font** (picture below).

Version 3, 23 December 2026 (UTC), for the owner, the lanes lead, the audit and the integrator. **Nothing in the product has changed.** The audit's verdict on versions 1 and 2 was CONFIRMED WITH GAPS; this version answers each gap. Measurements: `docs/handoffs/lanes/worksheet-real-text/measurements.md`.

## Recommendation

**Write the text and lines into the PDF ourselves, reading them off the pages the worksheet already lays out** (way B). Same button, same download. The worksheet lane keeps deciding what is on the sheet; only the last step changes, from photographing each page to reading it.

## The three ways

| | A. The browser's own print | **B. Drawn from the laid-out page** | C. Images with hidden text |
| --- | --- | --- | --- |
| What the teacher does | **Different.** A print dialog opens; for a file they must choose "Save as PDF" and check paper and margins | One press, one download | One press, one download |
| "12 pages exported" message | Goes | Stays | Stays |
| iPad and Chromebook (general knowledge, not tried) | The print sheet, with extra steps to save; on a Chromebook the school may block it | A download, as today | A download, as today |
| Words, formulas, graphs | Sharp | Sharp | Soft, at today's size |
| Copying or searching a formula | Loose pieces: "2−3" for 2⁻³ | Whole: `2^(-3)`, in most readers | Whole |
| Screen reader | Formulas in pieces; Safari not checked | Tagged, in our order | Can be tagged, over an image |
| Our own code | Least | Most: about 10 KB compressed | Nearly all of B's text code |

**Why not A.** It changes what teachers do, and leaves margins, headers and saving to each browser and school. **Why not C.** Almost all of B's work, and it still prints soft and large.

## How B works

1. **A private frame.** The sheet is laid out in a hidden frame of its own, with fixed styles, fixed width and its own fonts.
2. **A reader** takes each finished page and notes where every word, box, line and curve sits.
3. **A writer** puts those into the PDF, compressed and tagged.

Graphs are written as lines and shapes, with their numbers and names as text.

### Why a private frame

Today the sheet takes styles from the app around it. So the title turns almost white in the dark theme, and page breaks move with the browser's text size, the window's width and the screen's density.

| What was changed around the sheet | Result in the frame, nine sheets |
| --- | --- |
| Dark theme | The same file, byte for byte |
| Text size doubled | The same file, byte for byte |
| Window 600 wide instead of 1,280 | The same file, byte for byte |
| A true screen density of 2 instead of 1 | **The same page breaks on all 171 sheets** |

**Corrected after version 3.** I first reported that density still moved one question. That came from the test tool, which only imitates density after the page is laid out. With the browser started at a true density nothing moves. Densities of 1.25, 1.5 and 3 were tried on single lines and on three sheets. One browser engine only.

What still differs by a dot is a character none of our fonts has, such as ∛, because the device's own font draws it. No page break moved for it.

The frame holds the sheet's own colours, letter spacing and line heights, copied from what the app gives it today. **The four longer sheets are explained and gone.** The frame set lines more finely than an ordinary screen does, so four sheets gained a page. Today's way does the same on a dense screen, such as an iPad's: 10 pages more over the 171 sheets. The frame now sets lines as an ordinary screen does. One more sheet was longer because I had left the letter-pair spacing out of our font; it is back in. On the worksheet lane's stack to patch 12, **all 171 sheets break exactly as today** at density 1.

### The title and headings: the owner's choice

Today they use whatever font the device has, squeezed together. A device's own font cannot go into the file. I propose the sheet's own font, bold, at 24 px instead of 26. At 26 px, three more of the 57 lesson titles would have taken a second line; at 24 it is 12 titles, as many as today, and no page moves.

![Today on the left, proposed on the right](../handoffs/lanes/worksheet-real-text/2026-12-23-heading-today-and-new.png)

### Ruled lines stay out

The code asks for ruled lines in the work boxes, and today's PDF prints the boxes empty. The reader leaves them empty too. The worksheet lane's patch 11 draws them as real lines; that is its own question to the owner.

## When something cannot be done, the teacher still gets a sheet

| What goes wrong | What is printed | Tried |
| --- | --- | --- |
| A character no font has (∛, a name in another script) | That word as a small sharp picture, with its real text | Yes: ∛, and Chinese and Arabic names; also beside formulas and in a table |
| A font does not arrive | Its words as small pictures, with their real text | Yes: with one font missing, and with all of them missing |
| A page holds a drawing the reader does not know | **That page as today's image; the others as real text** | Yes, with one page made to fail |
| The new way fails altogether | Today's image PDF, whole | Yes, on one lesson: with no frame, and with the writer broken |

Nothing stops the file, and nothing is left blank. The image way stays until the new way has had real use.

![Made-up names and characters, printed by the trial](../handoffs/lanes/worksheet-real-text/2026-12-23-names-and-characters.png)

## Fonts

| Font | For | Source | Licence |
| --- | --- | --- | --- |
| Liberation Sans, regular and bold, version 2.1.5 | Words. Same letter widths as Arial | github.com/liberationfonts | SIL Open Font License 1.1 |
| KaTeX Main, Math, AMS and Size 1 to 4, version 1.1 | Formulas | Already in the app, inside `mathlive` 0.110.0 | SIL Open Font License 1.1 |

- **The licence allows** changing them, a public repository, serving them with an app, and putting them in documents. It asks that the licence travels with them, that they are not sold by themselves, and that a changed font drops its reserved name.
- **So** the licence file and both copyright notices sit beside the fonts, and our cut-down files get names of our own.
- **Size:** 358 KB on the site. Fetched only when a PDF is made.
- **Caching:** they go in `/assets/`, which `firebase.json` lets a browser keep for a year.
- **First load:** 0 bytes by content on sign-in, student Home and teacher Home, measured in scratch with the whole new way called, on the worksheet lane's stack to patch 12. It is measured again on every patch.

## What a screen reader gets

| On the page | What is read |
| --- | --- |
| Title and section names | Headings |
| A question | A group: its number, words, parts and choices in order |
| A table | A table, with rows and cells |
| A formula | Words from the app's own Read Aloud: "the cube root of the fraction 3 over 4x squared" |
| A graph | Its name, then its numbers and labels. **The name is mostly just "Graph"** |
| Borders, repeated headers and footers | Nothing |

A graph needs a real description, and that can give an answer away. The app already has a rule for it: while a question is open, a description names the kinds of marks, not where they are (`src/platform/language/graphDescription.js`). I would use that same description, in a patch of its own. No screen reader has been tried.

## A student sheet never carries an answer

The file holds only what the laid-out student page holds. Real text opens places an image did not have: a picture's description, a formula's hidden and spoken text, and the file's properties. The properties hold the assignment's title and the language, and nothing about the student.

I ran the audit's checker, which takes the answers from the stored questions, over the trial's 57 student sheets. It flagged one visible answer, five kinds of hidden words, and two in the sheet model. I looked at each kind:

- the "visible answer" is the inequality the question itself states (`Algebra2_Honors_Thanksgiving_Packet`, Classwork 3);
- the hidden words ("minus", "negative", "the power", "the square root", "the cube root") are the spoken form of formulas drawn on the page;
- the model's two are the word "continuous", which it did not report in the PDF. I did not trace these.

The checker was written for `main`'s sheets, and also reports many lines about question parts and "Question · continued". The audit then taught it the parts. Run on the 57 student sheets of the worksheet lane's stack to patch 12, it names 13 lines, and **I found no leak and no lost word among them**: the spoken form of a printed answer choice (4), a sentence that is both prompt and story and is printed once (8), and a fraction copied on one line (1). It exits 0 once it is taught those.

## The exports that fail today

With the site's stylesheet, 8 of 171 fail on `main`: a question is taller than a page. That happens during layout, before any PDF is written. Worksheet 3 mends it, not this design. With it, all 171 were made as real text.

## Worksheet 6, the first PDF

- **The low letters did not come back.** Each of the 57 student sheets was made as the first PDF after a page opened, with every font slowed. All 57 files were byte for byte the same as later ones.
- **Keep all of patch 6.** The new way needs only its wait for fonts, but the image fallback needs the rest.

## What I would touch

- `src/platform/resources/assignmentWorksheetPdf.js`, `generateAssignmentWorksheetPdfBlob`: try the new way first. `buildImagePdf` and `dataUrlBytes` stay, for the fallback.
- The same file, `buildPages`: two lines, so the pages are laid out in the frame and the wait is for the frame's fonts. And one `data-` mark in `setFormula`. **`buildPages` is the worksheet lane's; I have to ask.**
- New files: the frame, the reader, the writer, the fonts with their licence, and a development script that makes the fonts.
- Not touched: the model, the visuals, lesson notes, server functions, rules, `vite.config.js`.

## Tests, red first

**In the ordinary suite, no browser.** The writer takes plain data, so these guard every pull request from the first patch:

1. Text given to the writer comes back out of the PDF, in order, once.
2. That text is drawn visibly: not in an invisible mode, not in white, not under 3 points. A fault in my trial hid words that a text search still found.
3. A character or font that is missing gives a picture with its real text.
4. The properties hold the title and language only.
5. The same data gives the same file.
6. The fonts match the MathLive version installed, and the licence is beside them.

**In a browser, on all 57 lessons:**

7. Every question is there, in order, in the visible words and in the tags.
8. No answer on a student sheet, in the words, descriptions, spoken and hidden formulas, title or properties. Answers come from the stored questions.
9. The same page breaks with a changed theme, text size, window width and true density, and the frame in the browser's standard mode: without a doctype my trial came out 254 pages shorter.
10. The ink matches the screen, page by page.
11. The first PDF equals the second, with slow fonts and with one missing.
12. A page the reader cannot read becomes an image and the rest stay text; if the new way fails whole, the image PDF comes out.

For each I will list the faults planted to turn it red.

**Asked of the integrator:** tests 7 to 12 guard nothing until CI runs them, and that needs a line under `.github/`. Until then every patch says they were run by hand.

## Patches, each to the audit

May start now, by the lead's ruling of 05:42 UTC: the red tests, and the writer as a file nothing calls. Nothing is wired in until this version is accepted and the integrator has checked it.

1. The writer and its fonts, called by nothing.
2. The frame and the reader, called by nothing.
3. The switch, with images as the fallback. Held for the owner, with pictures.
4. Descriptions for graphs.
5. Removing the image way. **Held until the new way has had real use.**

## What is not proved

- Only Chromium on Linux was tried, on a page with the product's renderer and the site's stylesheet, not by pressing the button in the app. **One real iPad and one real Chromebook should be tried before the switch goes live,** and a printer and a screen reader.
- Copying a formula whole works in the readers behind Chrome and most Linux programs; the audit found one that does not.
- Two trial faults are left for the build: some parts, such as "a." and its question, are tagged as separate paragraphs. A formula's copied text used names such as "oo" for ∞; the trial now gives the signs.
