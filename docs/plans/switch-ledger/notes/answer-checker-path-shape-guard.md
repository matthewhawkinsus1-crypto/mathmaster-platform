# PATH-SHAPE-GUARD (the owner's Q53): why each hunk is in its box

Lane: answer-checker survey. Built on CHECKER-FIXES (third cut, `4eb095344`). Two of its box (d) hunks in `answerShapeGuard.js` joined this patch's hunks; the tool dropped them, and those hunks say so.

## Box (a): an owner-approved visible change

The owner accepted the smaller option on Q53 on 2026-12-20. Path's typed box gets the same equals-sign guard the lesson boxes have, and no grading changes.

- **`answerShapeGuard.js`.** The equals-sign part of the lesson guard becomes its own export, `equalsSignProblemForResponse`.
  - The lesson guard calls it with its keys, in the same order and with the same sentences, so no lesson verdict changes.
  - Without keys it counts only a bare `=`, never the `=` in `>=`, `<=` or `!=`, and it never asks for an equation.
- **`pathResponseEntry.js`.** The Path entry rule asks that function, so these are held back with the lesson box's own sentence, before a try is spent:
  - `f(x)=…`, with any name, and `y=…` in an expression box;
  - `m=…` in a number box.

## Proof

- `tests/platform/pathShapeGuard.test.mjs`, mutation-checked.
- **The Path bank, 3 draws of every family.**
  - 0 of the 14,343 keys and accepted answers is held back.
  - `f(x)=key` is held back in every expression box (714) and every number box (3,801).
- **Path boxes keyed with an equals sign.**
  - Every Path expression or number box whose key has an `=` has it as `>=`, `<=` or `!=`: inequalities and set-builder notation.
  - The one bare-`=` key, `P(x)=…` accepted in `a2h_pr_build_polynomial`, is a Test Cycle item. Test Cycle has its own runtime, which this patch does not change.

## Taken together with FORM-RULES (Q51, Q52), on `b7edad65c` (#852's head)

Both patches change the `return` of `pathEntryProblem` in `src/platform/path/pathResponseEntry.js`. Taken together, the line is `typedEntryNotice(…) || equalsSignProblemForResponse(field, value, { noKeys: true }) || answerFormHold(field, withoutTrailingFullStop(value))`. An equals sign is held first, by its own sentence. Then come an entry not in its box's form, and every entry in such a box until the rule is in. `tests/platform/answerFormRules.test.mjs` tests the two together; each operand is mutation-checked.

The ledger is recut by the tool on the pair:
- the four `answerShapeGuard.js` hunks keep this patch's keys and records;
- the two `pathResponseEntry.js` hunks are new keys, box (a), covering both rules.

## The audit's change: on the Path only the expression box (2026-12-20)

The Path server credits `x = 3` in a number box keyed 3, and `m = -2/3` keyed −2/3, and Q53 asked only for the expression box. So without keys (`noKeys`, the Path) the guard applies only its expression rule. A Path number box sends `x = 3`, `b = 4` and `m=-2/3` as before, and they are credited as before (`tests/platform/pathShapeGuard.test.mjs`).

The lesson number rule is unchanged. On main, the lesson grader credits `x = 3`, `b = 4` and `m = -2/3` in a number box (answerUtils `NAMED_EXPRESSION_PREFIX`), while the lesson screen holds them with "Write only the number, without an equals sign. Leave out the part before "=".". Check stays disabled, and no try is spent. Measured on `4eb095344` (one seat a lesson), 1,003 of 1,013 lesson number boxes, in 49 lessons, hold `x = key` while the server would credit it; the other 10 take it on both. The rule's comment said `b = 4` "was graded wrong and spent a try", which is no longer so. It now says what is true, with no behaviour change. Whether to keep the rule is put to the owner.
