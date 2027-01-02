# A card for every action the AI may use (lane: built-in AI design, slice A3)

**Why.** The AI's instructions list 63 actions by name and say nothing more about them, so the AI guesses the fields. Seven more actions work and are not listed at all. The integrator reports the owner's yes to the design on 22 December 2026: "I accept your recommendations on AI-1 to AI-14".

**What changes when it is on.** The instructions gain one section, "How to write each action". Each card says what the student does and what the author must give, and shows one example. The list of names gains the seven missing actions. A lesson for Grade 6, 7 or 8 or Algebra I is no longer offered actions that belong to a later course. The instructions grow by 8,000 to 21,000 letters. Nothing else in them moves.

**What a teacher sees.** With the switch off, nothing. With it on, "Copy" gives a longer text to paste into the outside AI, and the built-in AI reads the same text.

**The switch.** `AUTHORING_CARDS` in `src/platform/contract/authoringCards.js`. It came off. Off, the instructions are as they were, letter for letter.

**The switch on, as a patch of its own (box a; Q917).** It needs a website release and no server or rule change. To turn it back: the constant to false, and a website release. With it on, every action the AI is told of is explained, and the seven that were never named are named (`authoringSheetAlarms.test.mjs`).

**The faults the cards showed are mended.** Making these cards showed three faults in how the import reads a question. All three are mended on `main` (#946 and #954): `solveLiteral` marked every answer wrong; `analyzeData` marked "linear" wrong on real data, because the import dropped the author's choice; and a line written as a(x − h) + k lost its h.

`MARKED_WRONGLY_TODAY` (`tests/platform/fixtures/authoringCardWork.mjs`) is empty now. It must be empty before the switch goes on. If a new fault is found, name the action there.

**Exact answers.** Four tools used to mark a fraction or a root wrong: `analyzeComplex`, `solveExponential`, `solveLogarithmic` and `exponentialLogBridge`. Audit ten found it, and #954 mended it. Their cards now say that such an answer is fine, and a test marks the answer each card names.

**Small values.** `exponentialLogBridge` takes a decimal within 0.01 of the key, however small the key is, so for 5⁻³ = 0.008 it marks "0" right. Audit ten found it. The card asks for a value of 1/10 or more. The integrator's condition was that `AUTHORING_CARDS` stay off until the marking itself was mended on `main`. It is: "0" for 5⁻³ is marked wrong, and 0.008 and 1/125 right (`functions/shared/serverGrading/tools/exponentialLogBridge.mjs`).

**The proof.** `tests/platform/authoringCards.test.mjs` imports every example, once for each action and in every course it suits. It marks a right and a wrong answer with the server's own marking; the right answers were worked out by hand. It changes each number in each example and checks that the question changes, so a number that is dropped is caught. Three actions are not marked by that path (`fractionAnswer`, `chooseNumberLine`, `modelingLab`), and the reasons are written beside them.

**Also here, tests only.** The alarm on the instructions now reads the whole list of actions (it missed `operateOnFunctions`). The amount held for one AI request is pinned to a number worked out by hand, 462,000 millionths of a dollar for 3,000 letters.
