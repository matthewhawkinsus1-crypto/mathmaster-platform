# A square bracket on ∞ is wrong — what the change moves (2026-11-30)

**The defect.** `[−1, ∞]` was marked right (`tgp-u1-2` in
`docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md`). Both interval
readers turned a square bracket on ∞ into a round one without saying so:
`parseFlexibleIntervalNotation` (the number line tool) set
`maxClosed: Number.isFinite(max) && close === ']'`, and
`parseCanonicalIntervalNotation` (every other interval box) did the same. ∞ is
never included, so that is not interval notation.

**The rule now.**

- A student's interval notation with `[` on −∞ or `]` on ∞ is unreadable, so
  it is wrong, in every reader: the number line's notation stage (browser and
  server, one grader), the Step Algebra number line, the Path number line, a
  typed interval box (Path field, its teacher preview, a composed-workflow
  domain or range stage), and the Graph Analysis / Function Investigation
  domain, range and interval boxes. A typed assignment box with no interval
  declaration compares text and already refused it.
- An authored **key** is read as its author meant it
  (`parseCanonicalIntervalNotation(key, { infinityBrackets: 'round' })`), so a
  key written `[−1, ∞]` would still be answered by `[−1, ∞)` and by nothing
  else — not even by its own text through the "does not exist" text fallback.
  No key in the repository is written that way (below).
- The student is told **"Infinity always takes a round bracket."** (Spanish:
  "El infinito siempre lleva paréntesis, nunca corchete."): by the number
  line's own feedback, and by the shared miss check
  (`interval-infinity-bracket`, said while the item is open: it is a rule of
  the notation and names no value).
- The misconception classifier keeps reading the student's numbers as meant,
  so a reversed ray written `[−∞, 3]` is still named as one. It classifies and
  never grades.

## Live Challenge

Unchanged. Rush answers (Graph Feature Rush domain, range and intervals;
Inequality Rush) are built from taps, never typed: a drawing of dots and two
arrow flags (`numberLineSets.mjs`), compared as sets on the device
(`rushSession.recordCheck`) and on the server (`graphFeatureRush.applyRushAttempts`)
with the same `setsEqual`. Neither interval reader is on that path. An arrow
makes an end `null`, and `piece()` forces a `null` end open, so no drawing and
no stored target can be closed at ∞; the notation the rush shows uses `(`/`)`
there and is accepted by the strict readers. Classic rounds grade typed
interval text on the server only (the device never grades them), through the
same readers as everywhere else. Pinned by
`tests/platform/intervalInfinityBracket.test.mjs`.

## What moves on real content

`node scripts/audit-interval-infinity-brackets.mjs --base <worktree of main>`
grades every lesson in `teacher-import-jsons` (46 lessons, 1,811 item
instances): every typed box, number line and graph box whose key has an
infinite end, with the key in four spellings (right) and the key with each
infinite end's bracket made square (wrong), on main and on this branch,
screen and server.

| | Count |
| --- | --- |
| Boxes with an infinite end: graph boxes / number lines / typed boxes | 68 / 7 / 4 |
| Answers graded | 762 (279 right, 483 square bracket on ∞) |
| **Verdicts that moved** | **471**, every one a square bracket on ∞, right → wrong on screen and server (graph boxes 432, number line 39) |
| Square bracket on ∞ already wrong on main | 12 (typed range boxes in the DOL2 review, read as text) |
| Square bracket on ∞ still right | 0 |
| Right answers not right on this branch | 0 |
| Screen and server disagree | 0 |
| Any other verdict moved | 0 |

The moves are in 26 boxes of four lessons: Algebra 2 Honors Module 1 L1 Day 1
(interval, domain and range) and Day 2 (function attributes), L2 Day 1
(parent functions), and the Thanksgiving packet (including `tgp-u1-2` and
`tgp-u1-3`).

`node scripts/sweep-equivalence-verdicts.mjs --base <main> --check-wrong`
(every Path bank, docs/assignments, drafts and seed, 797,193 field verdicts and
50,387 graph-box verdicts): exit 0. Right → wrong 0, wrong → right 0, graph
boxes moved 0. It lists 69 near misses main accepted and this branch refuses;
all 69 are a square bracket on ∞ (the A2.7I reciprocal domain-and-range items,
23 keys).

`node scripts/audit-grading-parity-real-items.mjs` (45,219 typed answers,
9,780 pieces of tool work): identical on main and this branch, 0
disagreements, 0 keys not right.

**Authored text.** No string in `teacher-import-jsons` writes a square bracket
on ∞ (178 intervals with an infinite end). Outside it, the only one is the
prompt of a choice item that teaches this rule
(`seed/pathQuestionBank/authoring/algebra2NumberAndData.mjs`, A2.7I: "A
student writes the domain of a function as $(3, \infty]$. What is wrong…").
