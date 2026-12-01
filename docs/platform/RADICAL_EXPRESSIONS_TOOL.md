# Radical Workshop — radical expressions and rational exponents

Algebra II Units 9 and 10 (A2.7G rewriting radical expressions with rational
exponents, simplifying radicals, operating on them) have used plain answer boxes
because no tool covered them. The sketch is in
[`docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md`](../reviews/2026-11-21-thanksgiving-packet-tool-check.md),
"A tool for radical expressions and rational exponents". This document is the
design; the first slice ships with it.

Tool id **`radicalWorkshop`**, label **Radical Workshop**, Algebra II.

## 1. Step Algebra moves, or a new workspace?

**A new registry workspace.** The reasons, in order of weight:

1. **Step Algebra has no expression to act on.** Both of its engines
   (`StepByStepAlgebraCore.jsx`, `MultiRelationAlgebraCore.jsx`, ~3,300 lines
   each) are built around a *relation*: every move is "do the same thing to both
   sides", every line is checked by `validateRelationTransition` as a balanced
   equation, and grading reads a final relation (`x = …`). Simplifying √72x⁵ or
   rewriting ∜x³ is a chain of *equal expressions*, not a balanced equation.
   Moves such as `extractPerfectPower` would need an expression mode that the
   engines, the step verifier (`stepAlgebraStepVerification.mjs`), the
   submission envelope's transition kinds and the replay player do not have.
   That is a platform-wide change to the busiest files in the student app, for
   one unit.
2. **The radical slots are a fixed shape.** Every task in the sketch is a
   small, known layout: *radicand = perfect power × leftover*, *outside ⁿ√inside*,
   *base^(power/index)*, *outside × outside, inside × inside*. A form with named
   slots shows the structure the lesson teaches (the index and the power as
   separate places), is reachable by keyboard and a screen reader without a
   drag, fits a 390-px phone, and grades each slot with its own message. Free
   moves on a typed line show none of that structure.
3. **Server grading is direct.** A registry tool's work is a few named fields,
   graded by one pure function (`(question, work) → result`) that the browser and
   the server both run (`docs/architecture/adding-server-grading-to-a-tool.md`).
   No step replay, no new transition kinds, no change to ingestion.
4. **It stays out of other sessions' way.** Step Algebra's messages and panel are
   being polished in parallel. A separate tool touches none of their files: no
   Step Algebra source, no shared message tables.
5. **It is lazy-loaded like every registry tool** (`toolRegistry.js`
   `TOOL_LOADERS`), so the first-load budget does not move.

**Why not Polynomial Workshop views?** The Workshop is the closest model (its
messages were the clearest in the packet check) and the new tool copies its
habits: one view per mode, each slot checked, messages naming the slot. But its
mathematics is polynomial coefficient lists (`polynomialMath.js`), its mode
router and work shapes are pinned by its declaration, and radicals need a
different exact model (rational exponents over primes and variables). Adding
nine radical views would double a 750-line component and its grader for no
shared code. A sibling tool keeps both small.

What the new tool reuses: `ToolShell`/`TaskCard`/`Panel`/`ResultPill`,
`usePersistentToolState` and `toolDraftShape` (drafts survive navigation),
`useFieldUndoHistory` (Undo), `useReportToolWork` + `gradeToolCheck` (one
verdict, deadline finalization), `spokenMathValue` (read-aloud names), the
Spanish support pack, and the shared grading result.

## 2. Modes

| Slice | Mode | The student | Status |
| --- | --- | --- | --- |
| 1 | `simplify` | factors the radicand into a perfect nth power × a leftover, then writes outside ⁿ√inside | **this PR** (square and cube roots; numeric and monomial radicands) |
| 1 | `toExponent` | rewrites c·ⁿ√(bᵐ) or c·(ⁿ√b)ᵐ as c·b^(p/q), with the power and the index in separate slots | **this PR** |
| 1 | `toRadical` | rewrites c·b^(m/n) as c·ⁿ√(bᵐ) or c·(ⁿ√b)ᵐ, choosing where the power goes | **this PR** |
| 2 | `combine` | simplifies each term in place, then adds coefficients of like radicals; unlike radicals visibly stay apart | follow-up |
| 3 | `multiply`, `divide`, `rationalize` | outside × outside / inside × inside slots, an area grid for binomials, a rationalizing step where the student picks the multiplier (a conjugate for a binomial) | follow-up |
| 4 | `exponentRules`, `evaluate` | exponent-rule steps with the fraction arithmetic shown, "root first, then power" evaluation, a negative exponent as a reciprocal move | follow-up |
| 5 | answer boxes | the generic answer box reads radical and rational-exponent notation with the same model | follow-up |

The mathematics module already reads any index. Slice 1's schema accepts index
2 and 3 for simplifying (widening it is a schema change plus words, "fourth
root", in English and Spanish) and 2 to 6 for the conversions, whose slots are
numbers and whose messages name no root.

## 3. Authoring schema (Assignment V5 intent)

A V5 author writes the mathematics and the student action; the compiler
(`authoringIntentV5Core.js`) routes to the tool and writes the canonical
question. Nothing about the answer is authored: the platform derives it.

### `simplifyRadical` → mode `simplify`

```json
{
  "id": "rad-cw-1",
  "prompt": "Simplify $\\sqrt{72x^5y^2}$.",
  "studentActions": ["simplifyRadical"],
  "radical": { "index": 2, "coefficient": 1, "radicand": "72x^5y^2" },
  "assumePositive": false,
  "factorStep": true
}
```

| Field | Meaning | Default |
| --- | --- | --- |
| `radical.index` | 2 or 3 (slice 1) | 2 |
| `radical.coefficient` | an integer already outside the root (`3√72`) | 1 |
| `radical.radicand` | a monomial: an integer (negative only under a cube root) times letters with whole-number exponents, `72x^5y^2` | required |
| `assumePositive` | "assume every variable is positive": no absolute values anywhere | `false` |
| `factorStep` | ask for the factoring line before the result; `false` asks for the result only (a quiz) | `true` |

### `radicalToExponent` → mode `toExponent`

```json
{
  "prompt": "Write $5\\sqrt[4]{x^3}$ with a rational exponent.",
  "studentActions": ["radicalToExponent"],
  "radical": { "index": 4, "coefficient": 5, "base": "x", "power": 3, "powerPlacement": "inside" },
  "reduceExponent": true
}
```

`base` is a letter or a positive integer; `power` a whole number ≥ 1;
`powerPlacement` is `inside` (ⁿ√(bᵐ), default) or `outside` ((ⁿ√b)ᵐ).
`reduceExponent: false` accepts an equal exponent not in lowest terms (x^(4/6)).
An even power of a letter under an even root whose exponent reduces to an even
denominator changes the domain (∜(x²) = |x|^(1/2), while x^(1/2) needs x ≥ 0),
so such an item needs `"assumePositive": true` (the prompt says the variable
is positive); the validator refuses it otherwise.

### `exponentToRadical` → mode `toRadical`

```json
{
  "prompt": "Write $x^{2/3}$ as a radical.",
  "studentActions": ["exponentToRadical"],
  "rationalExponent": { "coefficient": 1, "base": "x", "numerator": 2, "denominator": 3 },
  "radicalForm": "any"
}
```

`radicalForm`: `any` (default — ⁿ√(bᵐ) and (ⁿ√b)ᵐ are both right), `inside` or
`outside` when the prompt fixes the notation.

Every intent also takes the platform's common fields (`hints`, `misconceptions`,
`translations`, `scaffold`, `directionSteps`, alignment, …), which `copyCommon`
already carries. The schema validator (`toolSchemas.js` →
`validateRadicalWorkshopQuestion`) refuses a radicand it cannot read, an index
outside 2–3, an even root of a negative integer, a non-integer coefficient, and
a zero denominator — at import, in Pre-Flight and in `validate:authoring-v5`.

The example items an author can copy are in
[`tests/platform/fixtures/radicalWorkshopItems.json`](../../tests/platform/fixtures/radicalWorkshopItems.json);
the tests compile them through the real import chain.

## 4. Grading rules

One shared grader, `functions/shared/serverGrading/tools/radicalWorkshop.mjs`,
over one exact model, `functions/shared/toolMath/radicalWorkshop/radicalMath.mjs`
(no mathjs, no floats for the verdict). Every expected value is recomputed from
the delivered question; the work holds only the text the student typed.

### The exact model

A monomial is *coefficient sign × ∏ primeᵉ × ∏ variableᵉ*, every exponent a
rational number. `72x⁵` is `2³·3²·x⁵`; `6√2` is `2^(3/2)·3^1`; `x^(3/2)`,
`x√x` and `x^1.5` all read as `x^(3/2)`. Two answers are **equal** when their
maps are identical, so equality never depends on the notation and never on
rounding. Absolute values are tracked per variable beside the map, because on the
real line √(x²) is |x|, not x.

### What a slot accepts (every simplest form)

A monomial slot reads `6`, `−6`, `6x^2`, `6x²`, `6·x^2`, `x^2·6`, `6*x^2`,
`6 x^2`, `6|y|`, `6abs(y)`, `|x^3|`, `|x|^3`, in any order of factors. A number
slot reads an integer. An exponent can be typed as two slots (numerator,
denominator). Notation is never a reason to mark an answer wrong unless the
question fixes it (`radicalForm`).

### "Simplest" — the conditions, each with its own message

For **simplify**, the result outside·ⁿ√inside is right when it is *equal* to the
given radical **and** every condition holds:

| # | Condition | Message when it fails |
| --- | --- | --- |
| S1 | equal to the given radical | names the slot that is off and the likely reason (below) |
| S2 | the inside has no perfect nth-power factor | "Not simplest yet: {inside} still has a perfect square factor. Take it out too." |
| S3 | every variable inside has an exponent below the index | "Not simplest yet: x^3 under a square root still holds x^2." |
| S4 | under an even root, the variables an odd extracted power leaves *unbarred* are either none or exactly the radicand's odd-exponent variables (their product's sign is the radicand's; any other choice is negative somewhere the radical is defined: √(x³y) → \|x\|√(xy), √(x³y³) → xy√(xy), √(x³) → x√x). A barred and an unbarred copy of one variable keep the unbarred copy's sign (x·\|x²\| ≠ \|x³\|) | "An even root is never negative, but x can be. Write it in absolute value bars." |
| S5 | no absolute value where none is needed (an even power, an odd root, a variable forced non-negative, or `assumePositive`) | "Not simplest yet: x² is never negative, so it needs no absolute value." |

The **factoring step** is right when *perfect × leftover = radicand*, the perfect
part is a perfect nth power, and it is the **largest** one (the leftover has no
perfect nth-power factor) — each with its own message.

For **toExponent**: base right (the coefficient stays outside — it is not
raised), exponent equal to m/n, and in lowest terms unless `reduceExponent:
false` ("4/6 is right but not in lowest terms").

For **toRadical**: equal value; the index is the denominator; the power is the
numerator; the coefficient stays outside the root; placement as fixed by
`radicalForm`.

### Misconception messages (wrong value)

The grader names the likely mistake from the work itself, never the answer:

| Seen | Message |
| --- | --- |
| √36 written as 18 (halved instead of rooted) | "The square root of 36 is the number whose square is 36 — not half of it." |
| coefficient already outside dropped (3√72 → 6√2) | "The 3 that was already outside the root multiplies what comes out too." |
| √(x⁶) → x⁴ or x^(6/2) kept as an exponent | "Divide the exponent by the index: how many whole times does 2 go into 6?" |
| a cube root treated as a square root | "This is a cube root: look for a perfect cube factor (8, 27, 64, …)." |
| leftover multiplied wrong | "These two factors do not multiply back to the radicand." |
| index and power swapped (∜x³ → x^(4/3)) | "The index is the denominator of the exponent; the power is the numerator." |
| power and index multiplied (x^(12)) | "A root is a fractional exponent: the index divides, it does not multiply." |
| coefficient raised ((5x)^(3/4)) or moved inside (∛(5x²)) | "The 5 is outside the root, so it is not raised to the 3/4." |
| placement not the one asked | "The question asks for the power inside the root." |

A teacher's own `misconceptions` on the item still apply on top (platform
`missFeedback`).

### Parts and score

| Mode | Parts (weight) |
| --- | --- |
| simplify | `factor` (1, only with `factorStep`) · `result` (2) |
| toExponent | `coefficient` (1, only when the radical has one) · `base` (1) · `exponent` (2) |
| toRadical | `coefficient` (1, only when it has one) · `index` (1) · `radicand` (1) · `form` (1, only when `radicalForm` fixes it) |

Blank is incomplete, never a wrong value. A tool that opens empty has no
untouched-but-filled state to guard. Hostile input (non-strings, 10⁹-sized
integers, deep exponents, 2,000-character text) returns an incomplete part, not
an exception; integers are capped so factoring stays bounded on the server.

## 5. Server parity plan

- **Declaration** `functions/shared/serverGrading/declarations/radicalWorkshop.mjs`:
  contract version 1, `defaultMode: 'simplify'`, every mode `SHARED`, a
  `resolveMode` that reproduces the component's own fallback exactly.
- **Grader** registered in `gradingManifest.mjs` and `toolGraders.mjs`; the
  component imports only its own grader, so `sharedGradersStayOutOfStartupBundle`
  holds and the first-load baseline is unchanged.
- **Parity suite** `tests/tools/radicalWorkshopSharedGrading.test.mjs`: browser
  (`gradeToolCheck`) and server (`gradeServerResponse`) verdicts, scores and parts
  are identical for right work, every equivalent notation, every "not simplest"
  case, wrong values, blank work, injected verdict keys, a response claiming
  another tool or a newer contract, garbage values; and the attempt record a
  server-graded attempt produces (`attemptInputsFromGrading` →
  `recordQuestionAttempt`).
- **Browser driver** `tests/browser/radicalWorkshop.mjs`: the example items go
  through the teacher import chain, mount in the real QuestionEngine, are solved
  through rendered controls at 1366×768 and 390×844, and the app's own tool
  response is graded by the server's grader and must match the verdict shown.

## 6. Accessibility, Spanish, phone

- Every slot is a labelled `<input>` ("Perfect square factor", "Outside the
  root", "Index"); the given radical is drawn with an `aria-label` from
  `spokenMathValue` ("the square root of 72 x to the 5th"); the verdict is a
  `ResultPill` (role status via the attempt outcome); the fix list is a list.
- Keyboard only: Tab order is the reading order; Enter in the last slot checks.
- **Spanish**: every grader message is a template in `esSupport.js`
  (`radicalWorkshopFixes`), mathematics in slots, so Translate beside the
  feedback shows Spanish and Read speaks it with a Spanish voice.
- **Phone**: the slots wrap (`flex-wrap`), the inputs keep a 44-px target, no
  sideways scroll at 390 px (`mobileToolProfiles`: `form`, `stack`).
- **Work View**: listed in `workViewInventory.js` with undo, instruction, task
  and help.

## 7. Remaining slices (follow-ups)

| Slice | Scope | Estimate |
| --- | --- | --- |
| 2 · `combine` like radicals | a term list; each term simplified in place with the slice-1 model; like-radical grouping and coefficient sums; S2–S5 per term; the √12 + √27 → √39 error named | ~1 PR: grader + view + Spanish ≈ 600 lines with tests |
| 3 · multiply, divide, rationalize | outside×outside / inside×inside slots; a 2×2 area grid for binomials; the rationalizing multiplier chosen by the student (√n, ∛n², a conjugate); "no radical in a denominator, no fraction under a radical" conditions; rational coefficients in the model | ~1–2 PRs; the model needs rational coefficients and two-term sums (≈ 900 lines) |
| 4 · exponent rules and evaluation | product, quotient and power rules on c·∏xʳ with the fraction arithmetic shown; "root first, then power" evaluation (8^(2/3)); negative exponents as a reciprocal move | ~1 PR (≈ 700 lines); reuses the exact model unchanged |
| 5 · answer boxes read radicals | route the generic answer box's equivalence for radical/rational-exponent keys through `radicalMath.mjs` so `x√x`, `x^1.5` and `x^(3/2)` are equal, and `0.667` is refused for 2/3 with "write the exact value" | ~½ PR, but it changes a shared grader: needs `audit:grading-parity` and `audit:answer-acceptance` runs over real items |
| Simplifying index 4 and 5 | schema allows 2–5 for `simplify`; message words for "fourth root" in English and Spanish | small |
| Lesson conversion | Units 9 and 10 items moved from answer boxes to the tool | content work, owner's call; no existing lesson is changed by this PR |
