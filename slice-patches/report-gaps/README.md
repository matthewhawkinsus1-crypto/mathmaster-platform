# From our own accessibility report: three patches

Each applies alone or with the others, in any order, on main `2e9ff54b9` (all three: tree `375a38cb4f9f0f52891c805b49a8bad70565001e`). They were made on main `e9327740c`. On top of #928's branch, two of them meet it in `accessibility-certification.yml` and in the harness's `fakeFunctions.js`: both sides are kept.

What is missing for each of the 17 points marked "Partially Supports": `docs/handoffs/lanes/accessibility-report-17-points.md`.

| Patch | sha256 | Tree on `e9327740c` |
| --- | --- | --- |
| `A11Y-CERTIFY-SIGN-IN.patch` | `c549086bb10b86a4c5fc3529fb8351a391e5608f1aea199f864f7c6a8b34fd46` | `f32a0cac358b7843ccfd95e8941bfdb0ad40ea9e` |
| `A11Y-LESSON-NOTES-PDF-TEXT.patch` | `bd630bf6358f0ba2d26a631b4dcdc207f6c2c61a873ce700fc69d75897e4b57a` | `0109c881c310bbc3c34beb9433fb696b34b4f82e` |
| `A11Y-REPORT-GAPS.patch` | `46536594665231b7d341f321032f44fa33249e070535f81a74bf57845c3058f4` | `e2e560ab585451a7e43e1ba0a6e6a58a217d2658` |

## 1. `A11Y-CERTIFY-SIGN-IN.patch`: tests only

The automatic run now opens the sign-in screen in six states: student, refused PIN, first time, two PINs that differ, teacher, teacher by email. Each is audited by axe and walked by Tab, on a laptop and a phone; in both themes; under contrast themes; at 200% text, 320 px and text spacing; and for target size.

**It finds nothing to fix.** With two faults planted (pale help text, a box with no name) every state turns red. Two things it does not see: the form that connects a Google account to a student, which the test school cannot reach, and the three sign-in faults a person met (F4, F14, F15a), which #928 fixes and holds with cases of its own.

## 2. `A11Y-LESSON-NOTES-PDF-TEXT.patch`: needs the owner's yes

WCAG 1.1.1, 1.3.1, 1.3.2, 2.4.2, 3.1.1; the footer 1.4.3. A lesson-notes PDF was a picture of each page, so a screen reader was given nothing. The picture stays. Under it now lies the page's text, invisible, in reading order: title, headings, paragraphs, lists, and formulas in the words the app's own screens say. The footer goes from 3.68:1 to 6:1.

| Measured | Before | After |
| --- | --- | --- |
| The same two pages | 673,530 bytes | 697,544 bytes |
| Time to make them | 0.75 to 0.95 s | 1.1 s, on a busy machine |
| The file loaded only when notes are made | 7,585 bytes | 13,713 bytes |

No library is added. **Notes already made stay pictures until they are made again.** Read back with Poppler and pypdf and by the test. veraPDF 1.28.2, against PDF/UA-1, reports one rule only: the file does not declare itself PDF/UA (5-1). It is left so, since that claim also needs a person's check. No screen reader has been tried. A formula an author types inside a sentence is read as typed.

Picture: `pictures/lesson-notes-pdf.png`.

## 3. `A11Y-REPORT-GAPS.patch`: needs the owner's yes

- **RG1**, 2.5.3, Accounts: "Combine with another account…" was called "Combine (student) with another account", so saying what it shows did not press it.
- **RG2**, 2.2.2: eight marks pulsed without end (Live Challenge's dots and low clocks, the graph's endpoint mark, Step Algebra's chosen factor). Each now stops within five seconds and stays drawn.
- **RG3**, 1.3.3, Graphing 2 and Systems Workspace: hints said "purple point" and "green overlap". They now name the point or the region.
- **RG4**, 1.4.1, 1.3.3, 3.3.1, the area model: a wrong cell was shown by a red edge alone. The message now says which ("Check row 1, column 2"), and any math box marked wrong says so to a screen reader.

Pictures: `pictures/area-model-before.png`, `pictures/area-model-after.png`.

## Second cut of 1 and 2 (audit eight)

- 1: its contract test imported a driver that starts a browser when imported, so without a server none of the file's tests ran. It reads the driver as text now; 27 of 27 with no server.
- 2: the hidden text's font was not in the file, which the PDF standard does not allow for this kind of numbering. A blank font, 500 bytes for these notes, is in it now.

The last cut of 2 and 3 adds tests only, for three faults audit eight planted that stayed green: text upside down on the page, a page's marks leading to another page's parts, and the "Check every cell" line. Each is red now.

After the first full suite, 2 also lists `purl.org` among the names that are never contacted (`scripts/lib/outboundServices.mjs`). It is a fixed name inside every PDF's title record; nothing is sent to it. `outboundServices.test.mjs` found it missing.

## Gates

| Gate | Result |
| --- | --- |
| New browser cases and source checks | red on main, green with the patches |
| Ledger, each patch and all three | exit 0; box (a), each marked as needing the owner's yes |
| First load, all three, as written | sign-in 0, a student's Home -3, a teacher's Home +80 |
| First load, all three, as downloaded | sign-in -2, a student's Home -17, a teacher's Home +34 (a few bytes either way are file names) |
| Full `npm run -s test:platform`, all three together | on tree `73d1e44c145d` (main `e9327740c`): 22,165 pass, 0 fail, 2 skipped. On tree `375a38cb4f9f` (main `2e9ff54b9`), run by audit nine: 22,171 pass, 0 fail, 2 skipped. An earlier run, on the cut before, had 2 failures: the `purl.org` name, now fixed, and a timing check (101 ms against 100, on a busy machine) in code these patches do not touch |

Main has moved to `c9734b4b6`: all three still apply there, together tree `3ec101158824d623bb61fa9180be320505f5e170`. The suite has not been run on that tree.

## The fix on #947: `A11Y-LESSON-NOTES-PDF-ONE-GREY-ON-947.patch`

sha256 `ed1fbbc83602611aaeb3c0b6b4cc16866f011d3a827c608a5f2694f7040a65a5`, on #947's head `cb0974ad8`; with it, tree `07247e0185dd12a138b4020fb0cf0802d4dec01d`. The change is in `lessonNotesPdf.js`; the only other file is that file's switch-ledger record.

`npm run audit:theme-colors` stopped #947: patch 2 wrote the grey `#5f6368` a third time. This lane had not run that audit. The theme token is wrong here: the PDF's page is a white sheet in either theme, and on the dark theme `--mm-text-muted` is `#b4bdca`, a pale grey. The three places share one value now. The baseline is as it was, and a two-page PDF is the same, byte for byte, before and after.

Checked: every step of the job "Tool tests, audits, builds and lint" passes here except its `npm ci`, which was not run; the PDF's browser test; 362 related platform tests. The full platform suite was not run again.

## #947 joined with main `dc8f618d2` (after #936 and #946)

#947's head `399c3b7a7` stops in three files, all of them switch-ledger records; no code stops. Take main's copy of each, then put `join-947-on-main-dc8f618d2/947-conflicts.diff` on top (sha256 `4350691049f1d6c335f2a1e475f04d4e821fc454d6e1af5a1754ec89f3466546`). It adds one record to each:

- `docs/plans/switch-ledger/src/components/liveChallenge/GraphFeatureRushRound.jsx.json`
- `docs/plans/switch-ledger/src/components/liveChallenge/LineGraphRound.jsx.json`
- `docs/plans/switch-ledger/src/components/liveChallenge/LiveChallengeStudent.jsx.json`

Expected tree: `3a5077b99267e6acbe47de5582feb46243c32750`. #947 still carried older records in these files (the sound on a student's own device, the final standings). Main has retired them, so they are not put back.

Git joined the three rounds' code by itself: against main, #947 changes one line in each, the pulse that now ends. Ledger 0 against main; every step of "Tool tests, audits, builds and lint" passes except `npm ci`, which was not run.

The full platform suite on that tree: 22,330 pass, 0 fail, 2 skipped.
