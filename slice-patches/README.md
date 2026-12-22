# Public pages: one patch, ready for audit

**The words on these pages are DRAFTS. The owner does his own legal review.** The patch ships them behind a switch that is off, so nobody sees them. Read `docs/handoffs/lanes/public-pages.md` first: it has every sentence with its source.

Nothing here is merged or deployed. No pull request is open.

## The patch

| | |
| --- | --- |
| File | `slice-patches/PUBLIC-PAGES.patch` |
| sha256 | `57ea0ffa137b67f8e8e3a1af0419d50671e59ac7ca254b66a5ef26d0b7504883` |
| Base | `main` at `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` |
| Tree after | `811b10b0632d2f26c2e7888e164f868dc4bac7cb` |
| Apply | `git am slice-patches/PUBLIC-PAGES.patch` on the base. Done here in a clean worktree: it gave that tree. |
| Same tree on this branch | commit `4b14dd0d1` |

**What a person sees change: nothing.** The switch `PUBLIC_PAGES` is off. Its box in the switch ledger is (b) for all 13 hunks in 9 files. Its row is in "The switches"; its notes are `docs/plans/switch-ledger/notes/public-pages.md`.

**Why one patch and not three.** The pages, the links and the switch share one switch row and one fold. Split, the first patch would ship pages that nothing links to. It can be cut in two (pages, then links) if the audit prefers.

## What the patch touches

Existing files, as sent to the integrator before editing:

| File | Change |
| --- | --- |
| `vite.config.js` | imports the switch; one `define` line |
| `src/main.jsx` | one conditional: at one of the three addresses, the page; otherwise `<AppShell />` |
| `src/LoginScreen.jsx` | one conditional: the three links after the form |
| `src/components/student/BuildStamp.jsx` | one conditional: the three links above the stamp |
| `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` | one row |
| `docs/plans/switch-ledger/src/LoginScreen.jsx.json` | two entries added; the entry already there is untouched |

New files: the switch (`src/platform/publicPages/`), the pages (`src/app/public/`, five files), three tests and a helper under `tests/platform/`, the browser check and its harness config under `tests/browser/`, eight ledger records, the ledger notes, and the lane page.

Not touched: `firebase.json`, `App.jsx`, the rules, `functions/`, any baseline, any existing test.

## The checks, on the tree above

| Check | Result |
| --- | --- |
| Platform tests (`npm run test:platform`) | 22,117 run, 22,115 pass, 0 fail, 2 skipped. Exit 0 |
| The two skipped | `real callable transaction: approved grade…` and `real callable uses canonical Challenge credit…`. They skip themselves without an emulator; this patch does not touch them |
| New tests in that count | 16: `publicPagesFold` 6, `publicPagesWords` 7, `publicPagesLinks` 3 |
| Off means off | `main` and this tree built in the same directory with the stamp fixed: `diff -r` exit 0, 783 files each, the same sha256 over all of them (in the lane page) |
| First load | Within baseline. Sign in, student home and teacher home are the same bytes as `main`, as written and downloaded (table in the lane page) |
| Lint | Exit 0; nothing reported in a file of this patch |
| Build, Firebase build | Both built |
| Functions manifest | 280 functions at `main`, 280 here, every definition identical |
| Switch ledger | 9 files, 13 hunks, all (b), none unexplained. Exit 0 |
| Browser, signed out at 390 and 1366 | `node tests/browser/publicPagesJourneys.mjs`: 148 checks, 148 passed |
| Each behaviour broken once | Eight mutations, each failed its test (table in the lane page) |

**One thing about the first full run.** The first run in this container gave 1 failure: `testsAffected.test.mjs`, "over past pull requests…", with "a real sample was checked (0)". The container's copy of the repository held only 255 commits, so the test found no past pull requests to sample. It reads history, not this patch. After fetching the history it passed, and the run above is the whole suite run again from the start with the history present. No test was skipped, loosened or changed to get there.

## What was not checked

The full list is in the lane page. The main ones:

- No CI run: nothing was opened as a pull request. The browser check is not wired into a CI job.
- The emulator suites (`npm run test:rules` and the others) were not run. The patch changes no rule, no function and no collection.
- Chromium only. No Safari, Firefox, iPad, real Chromebook, real screen reader or printer.
- The live system. No sentence was checked against production.
- Whether any sentence is lawful to publish.
