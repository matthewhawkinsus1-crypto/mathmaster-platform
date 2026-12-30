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
| `0001` to `0103` (the website part of track 3) | **website end** `081eeb8a17ad795f35156f1164140fcff382db0f` |
| `step-2/01` | `b0a27995e6b859f0632b43e4988ccd28ec5796c1` |
| `step-2/02` | `160f860de52de8a551046041cafb3698e78e56c8` |
| `step-2/03` | `85f401e11c486368c4aae7f19e458dcd96cc3c0a` |
| `step-2/04` | **step 2's end** `5dfd33d9f27604c4dbfb2b2fc09d8aedbbbaa7e0` |
| `SERVER-01` to `23` (no 22), then `WORKFLOW-01`, `02` | **full end** `03906f8da25be586d932cc376b257d6a3f9db614` |
| `WORKFLOW-03`, `04` (row 63: they land with this or before it) | `b572a2b4cd5d` |

Every file's sha256 is in `SHA256SUMS`. Applied from these files on the base in a second checkout: the same trees.

**The numbers are the old ones.** Not here: `0092` and `SERVER-22` (the "Practice" spelling already on the launch line replaces them), `0082` (one ledger record, nothing left in it). New: `0052-0-VITE-THREE-SETTINGS`, before `0052`. The first-hour lane's button cure `052182002c60` is **`0028`**, the same lines outside `docs/`.

## On the launch line's next tip, `b094128cc41ddaa4e7ce5a157c98f63900fef60c`

Base: that tip, its trial folder 02 to 25 and 28 to 32 (01 is on the line; 26 and 27 are kept off it) `d65e056786f6`, then `base/` 26 to 28, which apply plain: **`96a469fee9ce34c7bc7a265e1128d41c00bbee1a`**. Every file above applies in the same order but one: **use `on-b094128cc/0088-…` (sha256 `e6c1d686521ca7cfe5005d0570056e68d26e8b62404acbde508b24a5016ccd67`) in place of `0088`.** One ledger record of `App.css` sits among other records there; no line of the change is different.

| | Tree |
| --- | --- |
| website end | `ca2c2dca89107b36de33e7947287f7e00e80e2c1` |
| step 2's end | `3626f2f704b2fe0663deebecf825015d734fd87e` |
| **full end** | `828eee887aad107c348efea30960162531ac8a35` |

Ledger from `9c9f13f819e7`: 0 on the base and on the end. Every added and removed line outside the ledger, from base to full end, is the same on both bases (compared by program). Row 48's patch 28 meets nothing here.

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
- **The line's own test files**, 107 of `tests/platform` and `tests/tools`, on the full end: 1,017 of 1,017.
- **Audits, 30 December.** Audit two, 09:11 UTC: `0060` to `0081` CONFIRMED on both bases. Audit one, 09:23 UTC: row 59's part TAKE; `SERVER-06` to `21` CONFIRMED; the other rows and step 2 CONFIRMED UNCHANGED. Waiting: the student-screen polish audit, and audit three on step 2.
- **Running on the full end:** lint, `tests/tools`, the whole unit suite; then browser jobs.
- **Not run on this end:** the emulator suites; `check-first-load-budget`; the switches-off build against its base.
