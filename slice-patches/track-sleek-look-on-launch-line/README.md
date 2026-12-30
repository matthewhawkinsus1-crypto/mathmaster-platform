# Track 3, a sleek, consistent look, and step 2, cut again on the launch line

**In place of `../track-sleek-look/` and `../track-sleek-look-step-2/`,** which stay as they were for the record. Cut 30 December 2026. The owner's yes to landing it in the launch releases: Q706; to X6, the Move to Folder sentence and the bytes: Q710. Each merge, release and switch is its own yes. Applied nowhere by this lane.

## The base: tree `3dcca99e9a0abe56bb5f0ca0e580fe83b2286839`

| Step | What | Tree after |
| --- | --- | --- |
| 1 | the launch line's tip, `ef61311633798149f5414dc0a6e8cdbf02545402` (`claude/lane-after-release-set`) | `4685ac109d75` |
| 2 | its whole trial folder, `slice-patches/launch-trial-other-side/` 01 to 25, `git apply --index` in number order; last `25-GRAB-THE-GRAPH-LEDGER-JOIN` | `bb7c4f0fb3ab` |
| 3 | piece 3, `13cdbc315c31`, applies plain (`base/26-…`, the same change) | `5ad986222ccf` |
| 4 | contacts, `4b257c42c3ba` (`base/27-…`: two ledger records joined here, `TeacherWorkspace.jsx` and `gradebookTabView.jsx`; no other line changed) | `1bf3deddb6f6` |
| 5 | rows 34 to 36, `02546d80aa50` (`base/28-…`, the same change) | `3dcca99e9a0a` |

`base/` is `git apply --index`. Row 330 is not here.

## The line, with `git am`, in this order

| Files | Tree after |
| --- | --- |
| `0001` to `0103` (the website part of track 3) | **website end** `01960a570861fec1bce018f80b11f66ace609796` |
| `step-2/01` | `1ee6f630ce9aae8d81907cf8d5e591e01a1ae310` |
| `step-2/02` | `463a5541db4dfae208eb42c5371656f5b758f35b` |
| `step-2/03` | `1f4522c3ecf64c862cf145db9efc6a18036bbf24` |
| `step-2/04` | **step 2's end** `f81b20f325bc26131fefa186987c40342aaa9711` |
| `SERVER-01` to `23` (no 22), then `WORKFLOW-01`, `02` | **full end** `76475806cc959ab4fe13437b56f164a99cd33575` |
| `WORKFLOW-03`, `04` (row 63: they land with this or before it) | tried on the first form only |

Every file's sha256 is in `SHA256SUMS`. Applied from these files on the base in a second checkout: the same trees.

**The numbers are the old ones.** Not here: `0092` and `SERVER-22` (the "Practice" spelling already on the launch line replaces them), `0082` (one ledger record, nothing left in it). New: `0052-0-VITE-THREE-SETTINGS`, before `0052`. The first-hour lane's button cure `052182002c60` is **`0028`**, the same lines outside `docs/`.

## On the launch line's next tip, `b094128cc41ddaa4e7ce5a157c98f63900fef60c`

Base: that tip, its trial folder 02 to 25 and 28 to 32 (01 is on the line; 26 and 27 are kept off it) `d65e056786f6`, then `base/` 26 to 28, which apply plain: **`96a469fee9ce34c7bc7a265e1128d41c00bbee1a`**. Every file above applies in the same order but one: **use `on-b094128cc/0088-…` (sha256 `e6c1d686521ca7cfe5005d0570056e68d26e8b62404acbde508b24a5016ccd67`) in place of `0088`.** One ledger record of `App.css` sits among other records there; no line of the change is different.

| | Tree |
| --- | --- |
| website end | `3e585f64aa52c99ded53c534341c4cc6b8410b46` |
| step 2's end | `fcd18f39c50ed6d796de3c64889c9912b0051d64` |
| **full end** | `04834baf7cde4aa85e5996aa5fdaf2ce002d3571` |

Ledger from `9c9f13f819e7`: 0 on the base and on the end. Every added and removed line outside the ledger, from base to full end, is the same on both bases (compared by program). Row 48's patch 28 meets nothing here.

## On the launch line at `82562bd0f8bb`, whose trial list ends in two steps

Checked by applying these files (with `on-b094128cc/0088`); no test has run on either. Contacts and rows 34 to 36 (`base/27`, `base/28`) go under the line as before; piece 3 is the list's own 33 there.

| Base | Stops | Base tree | Website end | Step 2's end | Full end |
| --- | --- | --- | --- | --- | --- |
| first step, 02 to 33b | none | `3005b5d57988` | `73f7af622e26` | `ec92813cd0d4` | `aa114ec44e07` |
| second step, to 45 | two ledger records: 0057 (`StudentNextAssignment.jsx`), 0084 (`PathSessionPlayer.jsx`) | `1a7cbe920e49` | `7cd5ba4b16e7` | `ca1c22947d17` | `2b14dbcb21b2` |

Ledger 0 on each base and each end. What the line changes outside the ledger is the same in all three places, by checksum. The two records are joined in scratch only; the files are cut when that step is on the line.

## Second form, 30 December: `0052-0` is cut again, and every tree from it on moved once

The whole suite found one red: lightweight's own test, `firstLoadChunks.test.mjs`, counted one file group in every build setup, and `0052-0` adds one to the app's. The test now names exactly the groups there may be, in order, with no priority; each harness has the plan alone. **Only that test file differs between the old trees and the new.** No other file here has a new hash.

| | First form | **This form** |
| --- | --- | --- |
| `0052-0-VITE-THREE-SETTINGS` | `f0842d1f3b7a` | **`f0988dd44d8b`** |
| On `ef6131163379`: website end | `081eeb8a17ad` | `01960a570861` |
| step 2's end | `5dfd33d9f276` | `f81b20f325bc` |
| full end | `03906f8da25b` | `76475806cc95` |
| **On `b094128cc`:** website end | `ca2c2dca8910` | **`3e585f64aa52`** |
| step 2's end | `3626f2f704b2` | **`fcd18f39c50e`** |
| full end | `828eee887aad` | **`04834baf7cde`** |

The track 4 lane, whose test it is, 09:28 UTC: YES, it still guards what it was written for, and the harnesses may have the plan alone. Shown red, each alone: a third group, the group renamed, the plan's group missing, the new group first, a priority on it, a harness with one more group.

## Lands with it, and after it

On the full end `04834baf7cde`, plain `git am` in this order, ledger 0 after all four:

| Row | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 76, **lands with this line** | `20c-WHAT-THE-COLORS-MEAN` (`claude/lane-polish-student-screens`): without 0092 and SERVER-22, My Math Path still says "colours" and the spelling has no test | `f799722c7a25` | `bcd36e924e5e` |
| 71 | `1-ONE-TRY-SAID-ONCE` (`claude/lane-polish-fixes-question-screen`) | `4d40862a4e17` | `ccaa03a8bdb2` |
| N1 | `QUESTION-HEADING-NOT-TOOL-NAME-STRIP-KEEPS-ITS-HEIGHT-2` (the same branch) | `b6983763f060` | `073a55bb369c` |
| 70, not final yet | `3-DRAFT-SAVED-ONLY-WHEN-TYPED-ADDS-NO-BYTES` (the same branch) | `fee2977d5754` | `fa624fb908d6` |

## What an auditor must read: every line outside the ledger that is not the audited cut's

Compared by program, file by file. All the others only joined, and their ledger records moved.

| File | What is different |
| --- | --- |
| `0026` | one word in one sentence, on the launch line's own switch line: "Grade Transfer" is "Grade Export". The half for a district without Google Classroom said so already. The test list that went with first day 05 is not touched |
| `0052-0-VITE` | new: `vite.config.js`, the name link's file set beside lightweight's joined files and goal setting's rule. Written as two blocks, the later one silently won |
| `0052` | `vite.config.js` is no longer in it; `gradesDetailsWords.test.mjs` checks that all three settings are there; two cases of `responseInspectorJourneys.mjs` carry the launch line's `right: true` beside our words |
| `0053` | the pinned fingerprint, made again. With its words put back to "Establishing Baseline" it is the launch line's own `aa0321fe07a1`, so words are all that moved |
| `0056` | smaller: "practise" to "practice" is on the launch line already |
| `WORKFLOW-02` | stands beside Grab the Graph's step and its area |

`0005`, `step-2/01` and `SERVER-06` stopped on neighboring lines; joined, their own added and removed lines are the audited ones.

## Ran

- **Ledger** from `9c9f13f819e7` in one step: exit 0 on the base and on the full end.
- **First load** (`measure.mjs`; sign-in / student Home / teacher Home, gzip bytes): base 133,888 / 629,883 / 759,236; website end 133,888 / 629,772 / 757,220, **0 / -111 / -2,016**; full end 133,888 / 629,772 / 757,219. Without the vite file the website end is 13 and 33 bytes heavier.
- **The whole suite, on the first form `03906f8da25b`, ended by 09:49 UTC:** 26,015 tests, 26,012 pass, 1 fail (above, mended), 2 skipped; `tests/tools` 2,201 of 2,201; lint 0.
- **Audits, 30 December.** Audit two, 09:11 UTC: `0060` to `0081` CONFIRMED on both bases. Audit one, 09:23 UTC: row 59's part TAKE; `SERVER-06` to `21` CONFIRMED; the other rows and step 2 CONFIRMED UNCHANGED. Audit three, 09:27 UTC: step 2's four CONFIRMED, TAKE. The student-screen polish audit, 09:33 UTC: its part TAKE. All on the first form. **The new `0052-0`, audit one, 09:53 UTC: TAKE,** and the rest of its word carries to these trees.
- **On `04834baf7cde`:** the line's own test files and those that differ between the two ends, 1,053 of 1,053. **Browser jobs, sealed rig, ended by 11:50 UTC: 7 of 7 pass, 131 of 131 steps:** `browser-accessibility-keyboard-and-names` 25, `teacher` 11, `teacher-case-review` 13, `polish-screens` 28, `polish-screens-2` 31, `app-urls` 19, `teacher-new-view` 4. **Running:** the whole suite again. The student-side jobs are run by rows 30 and 39's lanes.
- **Not run on this end:** the emulator suites; `check-first-load-budget`; the switches-off build against its base.
