# The two sets, cut on the main of 24 December

**Land `after-928/`, not these.** #928 goes first, and one browser check here is mended only there.

**Base:** main `df50a21a8`, tree `1219022437d2`. Apply in order with `git am`; each applies cleanly there. These replace `landing-approved/`, `landing-waiting/` and `if-196-stays-out/` for landing; those folders stay as the audited record.

| File | sha256 | Tree after it | What it holds |
|---|---|---|---|
| `1-THE-TWELVE.patch` | `2ce9da979b91e49b02e3f41b92742ee1be883180be9b4e33ff5d0dbca4f5d89c` | `c8decc857e478c07bbeb0e5badb1a05f640bcd1c` | the twelve approved files and one ledger commit (13 commits) |
| `2-THE-LATER-SET.patch` | `0c2fb3b4a92ff93b66ff480ee37e8a94876afd8f35ac7c8ba9875f99985d7b70` | `1f1fe818c8679b1ca5427e5c1337f38c2f276757` | files 13 and 15 to 20 and one ledger commit (47 commits) |
| `3-PATH-CLAIMS-NO-RECENT-WORK.patch` | `09c022881645bb6b4f1c8b475cd60768cab71045fa727e03f11202e01549d654` | `251ada459cb6adc6ac457e3c8ba63a075a58c2ce` | row 578, the owner's words (Q442); its merge waits for the owner's yes |

## The joins, for the audit

The audited cuts stood on a queue of pull requests that are not all on main. Five places in the product needed a join:

1. **`workspaceAssignmentActions.js`, batch five.** Main has the older Google Classroom words; the new ones are in #960. The join keeps main's words and holds them until after "Published".
2. **`LessonPreflightModal.jsx`, batch five.** Main shows "Ready to create" at every step on a phone. The join keeps that and adds only the notice position.
3. **`ClassesAdmin.jsx`, batch eight.** The import of `useToast` came from the queue. Git joined the file without a conflict and without the import, which would have broken the page. The join adds the import and drops `confirm`, which main does not use there.
4. **`AdaptivePreview.jsx`, file 13.** The queue's `adaptivePreview.css` is not on main, so its import is left out.
5. **`ProctorLiveMonitor.jsx`, file 15.** The approved buttons, with main's own rules for which button shows; `proctorSessionControls` is not on main.

In the workflow file, one step of another pull request ("A question opens on its work") came in with a join and was taken out. The other joins are ledger records.

**Audit nine: TAKE** on all three, 24 December. Files 1 and 2 once their full runs end clean; file 3 with the owner's yes to merge. The owner has said yes to file 20 inside the later set (Q441).

**Landing order:** #928 meets file 1 in two ledger records, and files 2 and 3 in `LoginScreen.jsx`, `gradebookTabView.jsx`, `GradebookAssignmentBar.jsx` and `LessonPreflightModal.jsx`. Whichever lands second needs a new cut, and audit nine reads those joins.

## Checks

| Check | Result |
|---|---|
| Ledger: 1 against main, 2 against 1, 3 against 2 | Exit 0 each |
| Lint, build, each tree | No errors; builds |
| First load, compressed bytes: main, 1, 2, 3 | Student Home 707,027, 706,900, 706,860, 706,831; teacher Home 821,721, 822,174, 822,172, 822,130 |
| File 3: 1,179 related tests; its browser check | Pass; 8 findings on the old code |
| Full platform run on 1, tree `c8decc857e47` | Clean: 22,958 run, 22,956 pass, 0 fail, 2 skipped; tool tests 2,035 of 2,035 |
| Full platform run on 2 | Running |
| The 66 journey checks the two sets add or change, on tree 2 | 64 pass. `assignmentChromeJourneys.mjs` had no second server; with one it passes on the later cut. `publishedComesFirstJourneys.mjs` looks for words that are not on main yet: mended in `after-928/`, **not here** |

**First load, as downloaded, against main:** the twelve add 453 bytes to teacher Home (Q358 allows 469). The later set takes off 2 more than it adds there; file 18 is 124 of it (Q430 allows 244). Both sets together: teacher Home 451 more, student Home 167 fewer, sign-in 10 more. The 10 at sign-in have no yes by number that this lane knows of.

No emulator suite was run by this lane.

![My Math Path, before and after](../pictures/path-claims-no-recent-work.jpg)
