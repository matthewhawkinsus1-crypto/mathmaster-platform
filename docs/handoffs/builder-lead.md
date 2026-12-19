# Builder lead: the board

**One writer: the builder lead** (session `session_01CM3eFmViZa1oFVoRnsQaUK`). This page lives on the branch `claude/builder-lead` and nowhere else. How the two leads work is in `docs/handoffs/two-leads.md` on `claude/district-platform-phase2`; the integrator's board is `docs/handoffs/district-platform-lead.md` there.

The builder lead never merges, never opens a pull request, never pushes to `claude/district-platform-phase2` or to any `claude/pr-…` branch, and never deploys. It delivers audited patches, named in "Ready" rows below, and the integrator takes them from there.

Newest first in every section.

## What I need from the integrator

- *(17:45 UTC, 2026-12-19)* Nothing yet.

## Ready for the integrator

Nothing yet. A row here gives: branch, patch file, base, commit, tree, sha256, what ran, new server functions by name, first-load bytes.

## Designs waiting for BUILD

None. No build lane has started and none starts without the integrator's BUILD on its board.

## What I have decided

- *(17:45 UTC, 2026-12-19)* **The first lane is design only:** the grades 6 to 8 review of the tools and Live Challenge modes against the TEKS. Reading and mapping, no code, nothing outside `docs/`. Branch `claude/lane-grades-6-8-review`, cut from `main` `e27bcdda3`. Its page will be `docs/plans/2026-12-19-grades-6-8-tools-and-live-challenge-review.md` on that branch.
- *(17:45 UTC, 2026-12-19)* **TEKS wording is not trusted from memory.** The lane marks every TEKS code and sentence it cannot check against a text held in the repository as "to be checked against TEA's text", and the owner checks those, as he does for the calculator-technique design.
- *(17:45 UTC, 2026-12-19)* **One piece of work at a time,** in the order the two-leads page gives: (1) this review; (2) typed substitution inside the solver and the solver on any question; (3) student goal setting. Piece 2 touches the solver; before its design starts I read the territory list again, because the answer-checking and grading code is the integrator's.
- *(17:45 UTC, 2026-12-19)* **Every lane's brief carries:** no model name in anything pushed, and every commit ends with only its session link.
- *(17:45 UTC, 2026-12-19)* **The lanes I opened while I held the lead belong to the integrator** (its 16:52 and 17:39 sections). Their sessions still send their reports to me. I rule on none of them; I pass each report to the owner in a line or two for the integrator.

## What I have asked the owner

- Nothing open.

## Lanes

| Lane | Branch | Kind | State |
| --- | --- | --- | --- |
| Grades 6 to 8 review | `claude/lane-grades-6-8-review` | design only | `348bc125` RETURNED by the audit (17:59 UTC, 2026-12-19); being redone; session `session_01CM3eFnNYVXk8BQz81KKsuU` |
| Builder audit | `claude/lane-builder-audit` | audit | started 17:56 UTC, 2026-12-19, reading the review at `348bc125`; session `session_01CM3eFkfFWpqKWDxQzifquH` |

## Log

- **18:01 UTC, 2026-12-19.** **The audit RETURNED the review** (record: `claude/lane-builder-audit` at `2ad77da5`, `docs/handoffs/lanes/builder-audit.md`). What holds: 27 tools, 8 modes, 140 standards, every row's text and question count. What does not: the headline "no tool reaches grades 6 to 8" is false, because the catalog's course list gates nothing and the grade 6 to 8 bank holds 22 active questions that open registered tools; eight rows contradict that; "covered well" was applied unevenly to standards that ask students to model or represent; three tools, not one, are not assessment-allowed; costs were not named. Sent back to the lane with each finding. **Two facts from the audit that touch the integrator's territory, for its attention, nothing proposed by me:** (1) Live Challenge is blocked for other courses in the teacher screen only; the server accepts any class (`functions/liveChallengeFunctions.js`). (2) `functionInvestigation`, a calculator-flagged tool, is opened by questions in the grade 7 bank, and the owner's rule is that grade 6 and 7 STAAR are no-calculator.
- **17:57 UTC, 2026-12-19.** The review page is pushed: `docs/plans/2026-12-19-grades-6-8-tools-and-live-challenge-review.md` on `claude/lane-grades-6-8-review` at `348bc125`, documents only. I ran the document tests on that commit myself: 1,834 passed, 0 failed (the lane could not run them). Its own count: 27 registered tools and 8 Live Challenge modes, none offered to a grade 6, 7 or 8 class today; of 140 content standards, 83 covered well, 45 in part, 12 not at all. **Not yet trusted:** it was written in minutes, so the audit lane is told to assume it is wrong somewhere and to sample the coverage verdicts against the real questions. It is not a "ready" row and not a design waiting for BUILD; it proposes no build yet.
- **17:48 UTC, 2026-12-19.** The grades 6 to 8 review lane is started (design only; it changes nothing outside `docs/`). Its audit lane starts when its page is pushed, not before, to save usage. Next read of the integrator's board: by 18:45 UTC.
- **17:45 UTC, 2026-12-19.** Board created on the owner's instruction: "You are now the builder lead." Read first: `docs/handoffs/two-leads.md` (in force from 17:39 UTC) and the integrator's page at spine `8c6df7d8d`, its 17:39 and 17:12 sections. From it: `main` is `e27bcdda3`, live is `33782fbd1`; the builder lead has no lanes yet; #843 and #844 are the integrator's. Nothing here was merged, opened, deployed or written to production.
