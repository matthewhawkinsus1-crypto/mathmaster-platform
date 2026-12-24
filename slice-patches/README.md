# Public pages: one patch, ready for audit

**The words on these pages are DRAFTS. The owner does his own legal review.** The patch ships them behind a switch that is off, so nobody sees them. Read `docs/handoffs/lanes/public-pages.md` first: it has every sentence with its source.

Nothing here is merged or deployed. No pull request is open.

## The patch

| | |
| --- | --- |
| File | `slice-patches/PUBLIC-PAGES.patch` |
| sha256 | `92b40f892f9eb32c0fdaf3259235f6e20474893409cd97e42a7fae31d40d7f2b` |
| Base | `main` at `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` |
| Tree after | `08320133d799dea52530da9ad3263bf9f0e7a059` |
| Apply | `git am slice-patches/PUBLIC-PAGES.patch` on the base. Done here in a clean worktree: it gave that tree. It also applies on `main` at `870b3d781` (`git apply --check`); nothing was built or run there. |
| Same tree on this branch | commit `31b5a7ba4`, leaving out `slice-patches/` |

**What a person sees change: nothing.** The switch `PUBLIC_PAGES` is off. Its box in the switch ledger is (b) for all 13 hunks in 9 files. Its row is in "The switches"; its notes are `docs/plans/switch-ledger/notes/public-pages.md`.

**Why one patch and not three.** The pages, the links and the switch share one switch row and one fold. Split, the first patch would ship pages that nothing links to. It can be cut in two (pages, then links) if the audit prefers.

**This is the third cut, after audit six.** Audit six's verdict on the first cut (sha256 `57ea0ffa…`) was TAKE WITH CHANGES, with five things owed. All five are in this cut; the lane page lists them under "Changed after audit six". The second cut (sha256 `4208938d…`) only added the list of blanks to the lane page and is replaced too. The builds, first-load bytes, lint, functions manifest and browser check were run again on the changed source. The last commit before this cut added one test and words on the lane page, and no source file; the ledger, the lane's tests and the platform suite were run after it.

## What the patch touches

Existing files, as sent to the integrator before editing:

| File | Change |
| --- | --- |
| `vite.config.js` | imports the switch; one `define` line |
| `src/main.jsx` | one conditional: at one of the three addresses, the page; otherwise `<AppShell />` |
| `src/LoginScreen.jsx` | the import on line 6, and one conditional on lines 504 to 512: the three links after the form |
| `src/components/student/BuildStamp.jsx` | one conditional: the three links above the stamp |
| `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` | one row |
| `docs/plans/switch-ledger/src/LoginScreen.jsx.json` | two entries added; the entry already there is untouched |

New files: the switch (`src/platform/publicPages/`), the pages (`src/app/public/`, five files), four tests and two helpers under `tests/platform/`, the browser check and its harness config under `tests/browser/`, eight ledger records, the ledger notes, and the lane page.

Not touched: `firebase.json` (the lane page says why, under "For the integrator"; a test stops the switch going on without its three addresses), `App.jsx`, the rules, `functions/`, any baseline, any existing test.

## The checks, on the tree above

| Check | Result |
| --- | --- |
| Platform tests (`npm run test:platform`) | 22,121 run, 22,119 pass, 0 fail, 2 skipped. Exit 0. Run from the start on the tree above |
| The two skipped | `real callable transaction: approved grade…` and `real callable uses canonical Challenge credit…`. They skip themselves without an emulator; this patch does not touch them |
| New tests in that count | 20: `publicPagesFold` 6, `publicPagesWords` 7, `publicPagesLinks` 3, `publicPagesReady` 4 |
| Off means off | `main` and this tree built in the same directory with the stamp fixed: `diff -r` exit 0, 783 files each, the same sha256 over all of them (in the lane page) |
| First load | Within baseline. Sign in, student home and teacher home are the same bytes as `main`, as written and downloaded (table in the lane page) |
| Lint | Exit 0; nothing reported in a file of this patch |
| Build, Firebase build | Both built |
| Functions manifest | 280 functions at `main`, 280 here, every definition identical |
| Switch ledger | 9 files, 13 hunks, all (b), none unexplained. Exit 0 |
| Browser, signed out at 390 and 1366 | `node tests/browser/publicPagesJourneys.mjs`: 148 checks, 148 passed |
| Each behaviour broken once | Thirteen mutations, each failed its test, five of them new: the switch on over drafts, blanks, or hosting's no-cache list as it is today. One more must pass and does: every blank filled, every page approved, the switch on (table in the lane page) |

**One thing about the first full run.** The first run in this container gave 1 failure: `testsAffected.test.mjs`, "over past pull requests…", with "a real sample was checked (0)". The container's copy of the repository held only 255 commits, so the test found no past pull requests to sample. It reads history, not this patch. After fetching the history it passed, and the later runs are the whole suite run again from the start with the history present. No test was skipped, loosened or changed to get there.

## What was not checked

The full list is in the lane page. The main ones:

- No CI run: nothing was opened as a pull request. The browser check is not wired into a CI job.
- The emulator suites (`npm run test:rules` and the others) were not run. The patch changes no rule, no function and no collection.
- Chromium only. No Safari, Firefox, iPad, real Chromebook, real screen reader or printer.
- The live system. No sentence was checked against production.
- Whether any sentence is lawful to publish.

---

# Commercial guides: one patch, for audit nine

**This is the fourth cut sent to audit nine.** Its verdict on the third (sha256 `b5305d80…`) was TAKE WITH CHANGES, three small things owed: two stale lines on the lane page, and the test holding only half the Spanish classmates sentence. All three are in this cut, and nothing else; the difference is `slice-patches/COMMERCIAL-GUIDES-third-to-fourth.diff`. What follows describes the third cut's changes: Its verdict on the second (sha256 `5f588e40…`, on `main` `e9327740ce0d`) was TAKE, and the full suite passed on it. This cut is on a newer `main` and writes in the owner's "yes to all fourteen" of 24 December: the company contact address in the leader guide's last line, and the longer classmates sentence on the family page in both languages. The test changed with them. It needs audit nine's eye again. Its verdict on the first (sha256 `41e15537…`) was TAKE WITH CHANGES, six owed. All six are in this cut; the lane page lists them under "Changed after audit nine".

**Every page in it is a DRAFT for the owner.** Documents, five pictures, a list of claims and one test. No product code, no switch, nothing a person using the product sees. Read `docs/handoffs/lanes/commercial-guides.md` first.

| | |
| --- | --- |
| File | `slice-patches/COMMERCIAL-GUIDES.patch` |
| sha256 | `8876375055fe827a6b35e2cb1ce70ef1da9b74309fb3acb5c6b8080112dc4464` |
| Base | `main` at `498674247c569b94e9da6727ccc016f237c7aba6` |
| Tree after | `a9e2ba5dd6a104569e5b50ed68f23f7c80cb3ca2` |
| Apply | `git am slice-patches/COMMERCIAL-GUIDES.patch` on the base. Done here in a clean worktree: it gave that tree |

**What it adds (13 files, all new):** under `docs/commercial/`: `state-rubric-map.md`, `leader-guide.md`, `family-guide.md`, `family-guide.es.md`, `guides-sentences-for-the-owner.md`, `guides-claims.json` and five pictures; `docs/handoffs/lanes/commercial-guides.md`; `tests/platform/commercialGuidesClaims.test.mjs`. It changes no existing file.

It does not include `docs/handoffs/lanes/rubric-guides-check.md`, which is on this branch for the rubric-guides lane.

## The checks, on the tree above

| Check | Result |
| --- | --- |
| Platform tests (`npm run test:platform`) | **Running on this cut when this was written.** The third cut gave 22,521 run, 22,519 pass, 0 fail, 2 skipped on its own base. The new test passes on the tree above, 14 of 14 |
| The two skipped | The same two emulator-only tests as before; this patch does not touch them |
| New tests in that count | 14, all in `commercialGuidesClaims.test.mjs` |
| Lint | Exit 0; nothing reported in the new test |
| The check broken ten ways | Each failed, then was undone (list in the lane page), on an earlier cut of the test. On this cut three more were tried and failed as they should: the menu's names moved to their new file with "All Teachers" added; Practice cut to one try. With the names moved and nothing added, it passes |
| Every claim's words | Found by a script on this branch and on the base |

## What was not checked

- **No build, first-load measure, functions manifest or switch-ledger record:** the patch changes no file they read.
- **No browser check at 390 or 1366:** the guides are Markdown pages, not screens. The pictures were taken at 1366 wide, on `main`'s code at `870b3d781`, not on the base.
- No CI run, no emulator suites.
- No state document was read. No appraiser, fluent Spanish reader, lawyer or family has read a page.
- Nobody signed in as an administrator to try what the leader guide says that account can open.
- The check matches words. It opens no screen.
