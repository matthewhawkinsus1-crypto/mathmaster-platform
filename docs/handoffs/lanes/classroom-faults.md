# Lane: five classroom faults (investigation)

Branch `claude/lane-classroom-faults`, from `main` at 33782fbd. The lead is
the district-platform lead session. The findings are in
`docs/plans/2026-12-18-five-classroom-faults.md`, with the reproductions
beside them in `docs/plans/2026-12-18-five-classroom-faults/`.

## Status

**Part 1 (investigate) is done. Nothing has been built.** No file under
`src/` or `functions/` changed, so there are no switch-ledger entries. The
next step is an audit of the page, then the lead's choice of what to build.

| # | Fault | Reproduced | Smallest fix touches | Switch |
| --- | --- | --- | --- | --- |
| 1 | Second Late Pass on the same assignment | Yes (store, in-memory) | Server rule + store replay + browser list | Yes (class policy or flag) |
| 2 | Finish a Late Pass early | Yes (store, in-memory) | New student callable, override change kind, browser button. Classroom passback timing needs work. | Yes |
| 3 | Chromebook power-off, app will not load | No (inferred: a hung IndexedDB read after first render, with no deadline) | Browser only: measure the start-up stages, then a deadline and a one-time repair | Yes, for the repair |
| 4a | Look-alike answers marked wrong | Yes (real field + shared grader) | Shared grader (browser and server together) | Yes |
| 4b/c | `xx` → ×, `+-` → ±, Backspace removes both | Yes (real browser) | Browser only: `inlineShortcuts` | Ledger box |
| 5 | Classroom topics by week | Read only | Browser label and time zone, `ensureTopic` matching | Optional |

## Things the next lane must not miss

- **Fault 1.** "One per assignment" is a written plan rule
  (`docs/plans/2026-12-04-late-pass.md:96, 284`). The owner never decided it
  as a question. Changing it reverses the plan.
- **Fault 2.** Shortening a cutoff is refused by every override change today,
  and the shared-copy merge keeps the later cutoff while
  `sharedRetired` is false. Its production value was not read.
- **Fault 3.** The repair must never delete the student action outbox: it can
  hold unsent answers.
- **Fault 4.** NFKC turns ² into 2. The superscript rewrite must run first.
  Sweep the authored keys before changing the grader.
- **Fault 5.** Google's topic order, and whether `courseWork.patch` accepts
  `topicId`, are unconfirmed. Ask the owner to check the order in one class
  before anything is built.

## Owner decisions waiting

They are listed per fault at the end of each section of the plan page.
