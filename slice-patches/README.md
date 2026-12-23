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

**By base (23 December, 14:00 UTC).** The one file, sha256 above, applies to each with no change (`git apply --index`), and on each the built site is `main`'s: 784 files, byte for byte, so the first load is 0 bytes by content. Server functions: none.

| `main` at | Tree after | `tests/platform` | `tests/tools` | Plain checks, lint, ledger, builds | `main`'s own CI run |
| --- | --- | --- | --- | --- | --- |
| `c9734b4b6bbe` | `1613f50d6601f4731640fc9805464096abe59c81` | 22,250 pass, 0 fail, 2 skipped | 2,029 pass | each exit 0 | 51305968648, **green** |
| `5e709c6d28ac` | `308b7cc4714c8ef195e363955efc1b2e0f9f1342` | only the ledger test (14) and the patch's own (35): pass | 2,031 pass | each exit 0 | cancelled |
| `480698680928` | `a19c9ff02a215b46a3e83b21f713b5337f04a56a` | 22,257 pass, 0 fail, 2 skipped (shards 5,493, 5,727, 5,620, 5,417) | 2,031 pass | each exit 0 | 51336252151, not finished at 13:53 |
| `474dd9eef5ed` | `6eb1d84a285d65a5487a947e74690f0f5d9b2d62` | only the ledger test (14) and the patch's own (35): pass | 2,031 pass | each exit 0 | cancelled |
| `0d0883f236ff` | `9ec74ca70fa8964fca7562fd710faf07709b380f` | only the ledger test (14) and the patch's own (35): pass | 2,031 pass | each exit 0 | 51342505601, not finished at 13:53 |

**Not covered:** the emulator suites were not run on any of these. The 63 browser jobs were not run with the patch on any of them; they rest on `main`'s green run on `c9734b4b6bbe` and on the identical site. Nothing uses the writer until the worksheet stack and the next patches land, so no printed sheet changes yet.

**On `main` `c9734b4b6bbe` (23 December, 11:20 UTC).** The same file applies with no change (`git apply --index`). Tree after: `1613f50d6601f4731640fc9805464096abe59c81`. The merges moved 137 files; none is among the patch's 35.

| What ran, on exactly this tree | Result |
| --- | --- |
| `tests/platform`, four shards | 22,252 tests: 22,250 pass, 0 fail, 2 skipped (they need the database emulator); each shard exit 0 |
| `tests/tools` | 2,029 pass, 0 fail, exit 0 |
| `release:path:verify`; the ten seed and release checks of `full-platform-suite.yml`; `validate:authoring-v5`; `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `audit:theme-colors`, `audit:answer-acceptance`; `lint`; `ledger:switches`; `build`; `check-first-load-budget.mjs --report`; `build:firebase` | each exit 0 |
| Built site against `main`'s | **the same: 784 files, byte for byte**, names included. `npx vite build --outDir <folder>` in each checkout, both with `VITE_MATHMASTER_GIT_SHA=000000000000` and `VITE_MATHMASTER_BUILT_AT=2026-12-23T00:00:00.000Z`, then `diff -rq` on the two folders: exit 0. Without the same stamp five files differ, by commit name, build time and list order only |
| CI's 63 browser jobs | **not run here on this tree.** They open the same site with and without the patch, and no browser check opens a file of the patch. `main`'s own CI run 51305968648 on `c9734b4b6bbe` speaks for both, as the lanes lead agreed. It finished **green**: 101 jobs passed, 0 failed, 3 skipped (the nightly-only teacher jobs) |
| Emulator suites | **not run**; nothing under `functions/`, the rules or `tests/integration` names a file of the patch |

On the old base, `2e9ff54b9927`, seven of the 63 browser jobs ran with the patch before the run was stopped on the lead's word: `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-accessibility-keyboard-and-names`, `browser-large-text/1`, `browser-large-text/2` and `certify/capabilities`. Each exit 0. The other 56 have no result there.

**When it is called (tried in scratch, on `main` at `e9327740ce0d`):** imported straight into `assignmentWorksheetPdf.js` it added 21 bytes to the teacher's Home, because a file there lists what loads next. Fetched by an `import()` inside that file, it adds 0 bytes on all three. The switch will do the second.

**R2, from the audit's verdict on the first cut:** letters behind a picture use codes 33 to 122, which PDFium, Poppler and pypdf all read back (tried on one sheet, a name and a table cell in Chinese). Tests now hold those codes, letters with a two-byte number, and a tag for each part of a font.

**What the audit's first read asked for** (at `723433dfe721`)

- **Tests:** each letter's outline is compared with the source font's, every path command with what SVG says, and the rest of the list has a test of its own. The unused font format is deleted.
- **Words with no font** are written in a font that says what each letter is, so readers that pass over a replacement text still read them. A formula's own replacement text stays.
- **Matrices** keep eight places.
- **An error** carries the page's place in `page`.
- **A page printed as an image** is tagged as a picture, with words that say so.
- Also: a different tag for each cut font, a plain tree when none is given, and `scope` for table headings.
