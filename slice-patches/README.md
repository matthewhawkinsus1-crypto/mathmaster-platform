# Worksheets as real text: patches

| Patch | State | Cut on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `PAPER-1-WRITER.R2.patch` | **Delivered. Full suite green. Audit: TAKE.** Changes nothing a person sees. | `main` `2e9ff54b9927` | `4fff3dbd169b77f0647a3af66d489c1a4a303e8f` | `64dd7fcb978956751cab3c3c9b134b1cc41052fb36dd8e8f6afb74cb366775eb` |
| `PAPER-1-WRITER.patch` | **WITHDRAWN, do not use.** Audit: TAKE WITH CHANGES. Chrome's reader could not read words drawn as a picture. | `main` `2e9ff54b9927` | `841d2a327cc6bedcad5bcac0002dacb77e92ecee` | `d1921eaaa4466c5d0e161b9232e7d65404c7b1458db09a390529c1a28fc093c3` |

## PAPER-1: the PDF writer and its fonts, called by nothing

35 new files, none changed: the writer (`worksheetPaperWriter.js`), the font reader (`worksheetPaperFont.js`), eleven fonts with their licence and record, the script that makes the fonts, two tests with a PDF reader of their own, and the ledger records. **No file in `src/` imports it.** It does not need the worksheet lane's stack.

| What ran, on exactly this tree | Result |
| --- | --- |
| Its own tests | 35 pass, 0 fail |
| Planted faults, each in a copy | 66 of 66 turn a test red, among them the audit's |
| `npx oxlint` | exit 0 |
| `node scripts/switch-ledger.mjs --base origin/main` | exit 0; every hunk in box (c), no behaviour change |
| `vite build`, against `main` built the same way | the same site, file for file |
| First load by content, names held still | 0 bytes on sign-in, student Home and teacher Home |
| Full platform suite, four shards | 22,200 tests: 22,196 pass, 0 fail, 4 skipped; all four shards exit 0. Two of the skipped need the database emulator, two need older commits this clone does not have |
| `test:rules`, `build:firebase`, browser workflows | **not run**; no rules, functions or screens are touched. No CI browser check loads it: only its own two tests, their helper and the font script name it, and the built site is `main`'s |

Server functions touched: none.

**When it is called (tried in scratch, on `main` at `e9327740ce0d`):** imported straight into `assignmentWorksheetPdf.js` it added 21 bytes to the teacher's Home, because a file there lists what loads next. Fetched by an `import()` inside that file, it adds 0 bytes on all three. The switch will do the second.

**R2, from the audit's verdict on the first cut:** letters behind a picture use codes 33 to 122, which PDFium, Poppler and pypdf all read back (tried on one sheet, a name and a table cell in Chinese). Tests now hold those codes, letters with a two-byte number, and a tag for each part of a font.

**What the audit's first read asked for** (at `723433dfe721`)

- **Tests:** each letter's outline is compared with the source font's, every path command with what SVG says, and the rest of the list has a test of its own. The unused font format is deleted.
- **Words with no font** are written in a font that says what each letter is, so readers that pass over a replacement text still read them. A formula's own replacement text stays.
- **Matrices** keep eight places.
- **An error** carries the page's place in `page`.
- **A page printed as an image** is tagged as a picture, with words that say so.
- Also: a different tag for each cut font, a plain tree when none is given, and `scope` for table headings.
