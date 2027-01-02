# The grader mass test

A student's answer is read by several graders that must agree: the box on the
screen, the server, the shared answer-equivalence code, My Math Path, a secure
test's close, and the tool graders. The grader fuzz harness
([GRADER_FUZZ.md](GRADER_FUZZ.md)) types seeded cases. This types **every
question**: for each box of each lesson, bank and secure test it writes the
key the ways a student really types it, and near-misses that must be wrong,
sends each to every grader that reads that box, and holds every verdict to an
independent reading of the answer.

It is tests only, under `tests/platform/helpers/graderMassTest/` (its command is `cli.mjs` there). Nothing in the application loads it.

## What it covers

| Corpus | What | Graders compared |
| --- | --- | --- |
| `lessons` | every typed box of every lesson file, two seats | the screen's check, the server, the assignment matcher; and each right number typed in another box of the same question |
| `banks` | every typed field of every active My Math Path and CCMR question, every variant row | the Path box, the Path grader, the secure close; beside them, for information, the lesson route |
| `secure` | every typed field of every secure test row | the same |
| `stepAlgebra` | lesson, demo and Path Step Algebra items | the device, the server, the older string check, the Path contract |
| `systems` | the systems tool's boxes and the `system` family | the device, the server, Path |
| `solverRace` | every structure, three draws | the round's check, the Path contract |
| `lineGraph` | every Graph the Line slot, two draws: the graph, the choices, the built equation | the line check |
| `scalar` | literal, fraction, pair and system single boxes | the device, the server |

## How a verdict is judged

`variants.mjs` writes, for a key, a list of typed answers, each in a named
class and each marked:

- **right**: the key's value in another spelling (a trailing zero, a mixed
  number, a minus sign that is not the keyboard's, spaces, swapped sides);
- **wrong**: a slip (a sign, off by one, the reciprocal, the other direction
  of an inequality, the right number in the wrong box);
- **open**: a rule, not arithmetic (an unreduced fraction, `x = 5` in a number
  box, a percent for a number). These are counted by what each grader does and
  never judged.

A right or wrong variant is kept only when a reading that shares no code with
the graders confirms it: `exactNumber.mjs` (whole-number fractions, no
floating point) for numbers and pairs, and the parity audit's math oracle for
expressions. A variant no reading confirms is dropped and counted.

What is then reported, by class:

| Type | Meaning |
| --- | --- |
| `right-marked-wrong` | a right answer a student's grader marks wrong |
| `wrong-marked-right` | a wrong answer a student's grader marks right |
| `graders-differ` | two graders that must agree give one answer two verdicts |
| `right-held` | the box holds a right answer back to be retyped (nothing is recorded) |
| `held-and-would-be-right` | one grader holds what another marks right |
| `routes-differ` | a bank field graded as a lesson box would be marked otherwise (for information: the two are set up differently) |
| `threw` | a grader threw |

Every verdict is timed. One slower than `--slow-ms` (500) is listed.

## Running it

```
node tests/platform/helpers/graderMassTest/cli.mjs --shard 0/4 --corpus lessons,banks,secure --out s0.json   # and 1/4, 2/4, 3/4 beside it
node tests/platform/helpers/graderMassTest/cli.mjs --corpus stepAlgebra,systems,solverRace,lineGraph,scalar --out tools.json
node tests/platform/helpers/graderMassTest/cli.mjs --merge s0.json s1.json s2.json s3.json tools.json --out all.json --markdown findings.md
```

The whole run is about twelve minutes of processor time. It reads only, and
writes only `--out` and `--markdown`.

## What holds it

`tests/platform/graderMassTest.test.mjs` runs a fixed slice (every 97th box,
and a capped pass of the tool corpora) and fails on a cause that
`tests/platform/helpers/graderMassTest/known.json` does not list, on a throw, and on a slow
student-facing verdict. The list is what the run finds today, by type and
class. It only shrinks: an entry goes when its cause is mended and the mend's
switch is on. Adding one is the owner's decision, because it says a way of
marking a student's answer is accepted.

The findings of the first full run, and the mends cut from it, are in
[docs/audits/2027-01-02-grader-mass-test.md](../audits/2027-01-02-grader-mass-test.md).
