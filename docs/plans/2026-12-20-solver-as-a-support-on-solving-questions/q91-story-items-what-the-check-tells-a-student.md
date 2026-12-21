# Q91: on a story question, what would the set-up check tell a student about their own equation?

*For the owner. Design only: nothing here is built. Lane `claude/lane-solver-anywhere-design`, 2026-12-21.*

## In plain words

Today the solver is refused on story questions, where the student has to write the equation themselves (10 such questions in the built-in lessons). If they were admitted, the student would type their own equation, and the set-up check would tell them **only whether the solver can work with it**. It would **never tell them whether it is the right equation for the story**. It does not see the question, the story or the answer key.

So a student who writes a wrong equation hears "Ready: solve for u." exactly as a student who writes the right one does. They solve it with every move accepted, and get a wrong answer. The panel's warning, shown before anything else, is the only protection: **"The solver checks your moves, not your equation. Check your equation against the question."** After solving, the panel shows the result and asks **"Does u = 12 make sense in the question?"** It never says whether it does. The answer box grades the student's answer exactly as it does today.

## What the student would see, message by message

The check reads what the student typed and the letter they chose, nothing else. Its possible answers, with the exact words, are below. None of them is "right" or "wrong", and a test holds that no sentence judges the set-up.

| The student types | The panel says |
| --- | --- |
| `15 + 4u = 63` (the right equation for "a $15 fee plus $4 a unit, $63 in all") | "Ready: solve for u." |
| `15u + 4 = 63` (a wrong one) | "Ready: solve for u." (the same) |
| `15 + 4u` (no equals sign) | "Write an equation with one = sign." |
| `15 + 4u = t` (two letters, none chosen yet) | "Choose the letter to solve for." |
| `4u > 63` | "The solver here takes an equation with one = sign. It does not take an inequality yet." |
| `u^2 = 63` | "The solver can't take the square root of u yet." |
| `2f(u) = 10` | "If you mean f times u, write f*u. If f(u) is function notation, write the expression it stands for in place of f(u): the solver can't read function notation." |
| something it cannot read | "MathMaster could not read what you typed for the left side yet. …" |
| `63 = 63` (no letter) | "Your equation needs a letter to solve for." (never evaluated: the panel is not a calculator) |

The other refusals (a letter under a root, in a denominator, multiplied by itself, in an exponent, inside a function such as sin or log, not linear) each name the letter and say what the solver cannot do.

## What admitting story questions would take

1. **The owner's yes**, because it changes what the feature is for. Today the button appears only where the question's own equation sets up, so the student never has to write the equation.
2. **One rule change in slice 5**: the "the question's own equation must set up" gate would allow a question with no equation in it. The structural refusals and the refused list stay.
3. **Nothing new in the check.** Comparing the student's equation with the key (for example, solving it and checking the result) is **not proposed**. It would tell the student whether their answer is right before they submit, which is a verdict.

## The 10 story questions today (built-in lessons)

DOL5 Review q07 (triangle perimeter), q09 (T-shirts), q13 (locker plans); the same three in the Honors copy, plus Honors q33 (machine rental); Module 3 T1 L1 Honors pr-9 ("Parameters") and pr-10 ("Build an equation"); T1 L3 Honors pr-16 (delivery driver). Since the audit, pr-9 and pr-10 are refused by name in any case: their equations sit in the answer labels.

## Verified, and not

- **Verified in code:**
  - the check's inputs (`checkSolverSetup(typed, letter)` in `src/platform/algebra/solverSupport/setupCheck.js`: no question, no key);
  - every sentence above (`setupMessage`), and the test that no sentence judges right or wrong (`tests/platform/solverSupportSetupCheck.test.mjs`);
  - that `15u + 4 = 63` and `15 + 4u = 63` both read "ready";
  - the panel's two sentences and the result line (`SolverSupportPanel.jsx`, slice 5, and its tests);
  - the list of 10 (the recount, `notes/solver-support-slice1b.md`).
- **Not verified:**
  - how students act on the warning;
  - whether "Does it make sense in the question?" is enough;
  - any story question in a browser: the button is never shown on one today.
