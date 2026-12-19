# Lane: five classroom faults

Branch `claude/lane-classroom-faults`, from `main` at 33782fbd. The lead is
the district-platform lead session. The findings are in
`docs/plans/2026-12-18-five-classroom-faults.md`, with the reproductions
beside them in `docs/plans/2026-12-18-five-classroom-faults/`.

## Status

**Part 1 (investigate) is done; Part 2 (build) is done for faults 3, 4 and 5.**
The owner accepted every "Owner decides" suggestion except re-grading and
listing past attempts, which are dropped. Faults 1 and 2 (the second Late
Pass and "I'm done") went to the restroom lane; the start-up deadline and
repair wait for CF2's measurements.

| Slice | What | Head | Audit two |
| --- | --- | --- | --- |
| CF1 | `xx` and `+-` stay as typed | dc09a71e, merged as #822 | TAKE |
| CF2 | each start logs its stages, on the device only (+48 / +95 / +88 gzip bytes; the owner accepted up to 0.1 KB) | 12418e41, merged as #823 | TAKE |
| CF3 | "Week of Nov 16 – 20" topics, district time zone, no duplicate of an old-form week; teacher Home 1.2 KB smaller | e240b99b | TAKE |
| CF4 | look-alike fold in the shared grader, behind `FOLD_LOOK_ALIKE_CHARACTERS` (ships off) | c808aed9 | TAKE |
| CF5 | the fold's two known limits: nested font groups, order with asEditorSpelling (switch still off) | b0caf335 (re-cut on 6371bbbf) | with audit two |

CF3 and CF4 are stacked on main a53a3ab0 (CF2, tree 6a702bff), each on the one
before. Patches, trees and gates: `slice-patches/README.md`. Still open from
fault 5: Classroom's topic order is unconfirmed (the hint at
`ClassroomManagerV2.jsx:929` is unchanged), and plan step 4, the
repair/republish fallback, was not built.

The investigation's table, for reference:

| # | Fault | Reproduced | Smallest fix touches | Switch |
| --- | --- | --- | --- | --- |
| 1 | Second Late Pass on the same assignment | Yes (store, in-memory) | Server rule + store replay + browser list | Yes (class policy or flag) |
| 2 | Finish a Late Pass early | Yes (store, in-memory) | New student callable, override change kind, browser button. Classroom passback timing needs work. | Yes |
| 3 | Chromebook power-off, app will not load | No (inferred: a hung IndexedDB read after first render, with no deadline) | Browser only: measure the start-up stages, then a deadline and a one-time repair | Yes, for the repair |
| 4a | Look-alike answers marked wrong | Yes (real field + shared grader) | Shared grader (browser and server together) | Yes |
| 4b/c | `xx` → ×, `+-` → ±, Backspace removes both | Yes (real browser) | Browser only: `inlineShortcuts` | Ledger box |
| 5 | Classroom topics by week | Read only | Browser label and time zone, `ensureTopic` matching | Optional |

## Audit three

Audit three read 4c45ce74 and said "take with changes", with four changes.
All four are made on the page (its section "Corrected after audit three"):

1. Fault 2: the attendance-extension precedent for shortening.
2. Fault 4b: the `-+` item removed.
3. Fault 4a: NFKC replaced by a two-block fold, with must-stay tests.
4. Fault 1: the weekly count must read `previousUses`.

The page also gained an "Owner decides" list per fault and a suggested build
order with sizes.

## Things the next lane must not miss

- **Fault 1.** "One per assignment" is a written plan rule
  (`docs/plans/2026-12-04-late-pass.md:96, 284`). The owner never decided it
  as a question. Changing it reverses the plan. A second use overwrites the
  one use document, so the weekly limit and the gradebook's class line must
  read `previousUses`.
- **Fault 2.** The attendance extension already writes a shorter cutoff, but
  its stub is what the return check-in reads as an absence
  (`returnCheckIn.js:125-126`), so "I'm done" cannot borrow the stub. The
  production value of `sharedRetired` was not read.
- **Fault 3.** The repair must never delete the student action outbox: it can
  hold unsent answers.
- **Fault 4.** Never NFKC the whole answer. Fold only U+1D400–1D7FF and
  U+FF01–FF5E, plus the single folds listed. Sweep the authored keys before
  changing the grader.
- **Fault 5.** Google's topic order, and whether `courseWork.patch` accepts
  `topicId`, are unconfirmed. Ask the owner to check the order in one class
  before anything is built.

## Owner decisions waiting

They are listed per fault at the end of each section of the plan page.

Audit two's notes on CF5, for the slice that turns the fold on: (1) pin that
\mathrm and \text stay as written (unwrapping them breaks no test today);
(2) the walk stops after 64 groups, which fails safe (later groups stay
wrapped, so they don't match), but no test names that limit yet.
