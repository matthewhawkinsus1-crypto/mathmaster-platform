# The calculator's number keys in order (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the calculator draws its keys four to a row. The scientific calculator had seven function keys above the numbers, so every key after them slipped one place: "( ) ÷ 7", "8 9 × 4", "5 6 − 1", "2 3 + 0". At every width, and wherever the calculator opens. The square root calculator had one key above the numbers, which put ÷ × − + at the left of the numbers.

**What changes:** the order of the keys only. In the scientific calculator the exponent key joins the function keys, which makes two whole rows. In the square root calculator the square root key takes the place the exponent key has in the basic one.

**What does not:** each mode offers exactly the keys it did (`tests/browser/teacherWorkflow/calculatorKeypadJourneys.mjs` checks the list, and `tests/platform/tsia2CalculatorMode.test.mjs`). The basic calculator is untouched. Who gets a calculator, and which, is untouched: grades 6 and 7 still get none.
