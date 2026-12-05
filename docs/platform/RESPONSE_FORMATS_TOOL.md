# Answer Formats (`responseFormats`) — STAAR's non-multiple-choice answer types

Status: built 2026-12-05 on `claude/staar-answer-types-20261205` (run C of
[`docs/plans/2026-12-04-staar-mode-and-dol5-review.md`](../plans/2026-12-04-staar-mode-and-dol5-review.md),
which holds the measured STAAR spec, §3 "Answer types").

One lazy-loaded registry tool with four modes, one shared grader, one model:

| Mode | studentActions | What the student does |
|---|---|---|
| `multiselect` | `selectMultiple` | "Select **TWO** correct answers.": option cards with square checkboxes, exactly `selectCount` chosen |
| `inlineChoice` | `chooseFromDropdown` | one or more drop-down menus inside sentence text, each with its own options and key |
| `tileBoxes` | `placeTiles` | a tile bank above sentences or math with answer boxes: drag a tile, or tap a tile then tap a box; single-use or reusable tiles; a box may be half of a stacked fraction |
| `matchTable` | `matchTableGrid` | a table where each row gets exactly one of the column headings |

Aliases (case and punctuation ignored): multiselect, select two, select all
that apply · inline choice, dropdown, drop-down in sentence · drag and drop,
drag tiles to boxes, tile boxes, move tiles · match table, table grid, yes/no
table.

## Files

| What | Where |
|---|---|
| Model: reading a question, validation, reading work, scoring | `functions/shared/toolMath/responseFormats/responseFormatsModel.mjs` |
| Grading declaration (all four modes shared-server) | `functions/shared/serverGrading/declarations/responseFormats.mjs` |
| Shared grader (device, QuestionEngine and server) | `functions/shared/serverGrading/tools/responseFormats.mjs` |
| Tool (lazy chunk) and its stylesheet | `src/tools/responseFormats/ResponseFormats.jsx`, `ResponseFormats.css` |
| Worked-solution review | `src/tools/shared/reviews/responseFormatsReview.js` |
| V5 compile | `src/platform/contract/authoringIntentV5Core.js` (`RESPONSE_FORMAT_ACTION_MODES`, `case 'responseFormats'`) |
| Sample assignment (DOL #5 TEKS, all four formats) | `docs/assignments/staar-answer-formats/Algebra1_STAAR_Answer_Formats_Sample.json` |
| Tests | `tests/tools/responseFormatsSharedGrading.test.mjs`, `tests/platform/responseFormatsAuthoring.test.mjs`, browser `tests/browser/responseFormats.mjs` |

## Authoring (V5)

Blanks in text are `[[id]]` (not `{{id}}`, which a Question Family fills). A
stacked fraction of two boxes is `[[frac:numeratorId/denominatorId]]`.
Mathematics goes in `$…$` in any option, sentence, tile, row or column: it is
drawn with MathText. Options, tiles and columns are strings or `{ id, label }`.
A key names an option by the id the author wrote, or by its exact label (or
that label without its `$…$`: `"3"` names `"$3$"`). A key is never read as a
position: with options `["3", "5", "7", "10"]`, `"correctOption": "3"` is the
option 3, not the third option. A key that is one option's id and another
option's label is refused as ambiguous.

`selectCount` is always written by the compiler (from `correctChoices` when
the author leaves it out), so the student's copy still says "Select **TWO**"
after the answer-key split moves `correctChoices` off it.

**Order on screen.** `"shuffleOptions": true | false`. Multiselect cards are
shuffled by default (a stable order per question, the same on every try, the
authored first card never first), as MathMaster's other choice lists are.
Drop-down options and tiles keep the authored order unless the author sets
`"shuffleOptions": true`; table columns are headings and never move. Only the
drawing order changes: ids, work and grading do not.

**Answers in either order.** `correctTiles` means "any of these tiles is right
in this box", box by box. For two answers that may go in either order
(`x = [[a]] or x = [[b]]`), give one order in the boxes and the other in
`acceptedPlacements`. Do not give both boxes `correctTiles: ["3", "-2"]` with
`reuseTiles: true`: a student who puts 3 in both boxes would be marked right.

```json
{ "studentActions": ["selectMultiple"], "prompt": "Which equations represent the line?",
  "options": [{ "id": "a", "label": "$y = -3x + 8$" }, { "id": "b", "label": "$y = 8x - 3$" },
              { "id": "c", "label": "$3x + y = 8$" }, { "id": "d", "label": "$3x - y = 8$" }],
  "correctChoices": ["a", "c"], "selectCount": 2 }
```

```json
{ "studentActions": ["chooseFromDropdown"], "prompt": "Compare f(x) = 2x + 1 and g(x) = 2x − 4.",
  "sentence": "The graph of $g$ [[rel]] the graph of $f$.",
  "dropdowns": [{ "id": "rel", "label": "How the graphs compare",
                  "options": ["is parallel to", "intersects", "is the same line as"],
                  "correctOption": "is parallel to" }] }
```

```json
{ "studentActions": ["placeTiles"], "prompt": "Show the range.",
  "tiles": ["0", "12", "240", { "id": "le", "label": "≤" }, { "id": "lt", "label": "<" }],
  "reuseTiles": true,
  "lines": ["[[low]] [[op1]] $y$ [[op2]] [[high]]"],
  "boxes": [{ "id": "low", "correctTile": "0" }, { "id": "op1", "correctTile": "le" },
            { "id": "op2", "correctTile": "le" }, { "id": "high", "correctTile": "240" }] }
```

```json
{ "studentActions": ["placeTiles"], "prompt": "What is the slope of 7x + 3y = 6?",
  "tiles": [{ "id": "n7", "label": "$-7$" }, { "id": "p7", "label": "$7$" }, { "id": "p3", "label": "$3$" }, { "id": "n3", "label": "$-3$" }],
  "lines": ["slope $=$ [[frac:num/den]]"],
  "boxes": [{ "id": "num", "correctTile": "n7" }, { "id": "den", "correctTile": "p3" }],
  "acceptedPlacements": [{ "num": "p7", "den": "n3" }] }
```

```json
{ "studentActions": ["matchTableGrid"], "prompt": "Consider the system x + y = 5 and 2x − y = 1.",
  "rowHeader": "Ordered Pair",
  "columns": ["In the solution set", "Not in the solution set"],
  "rows": [{ "id": "p1", "label": "$(2, 3)$", "correctColumn": "In the solution set" },
           { "id": "p2", "label": "$(0, 5)$", "correctColumn": "Not in the solution set" }] }
```

Other fields: `"partialCredit": "perPart"` (default `"none"`), `"presentation": "staar"`,
`correctTiles: [...]` (several right tiles in one box), box/drop-down `label`
(the name a screen reader says and the part's label in the gradebook).

Pre-Flight (`validateResponseFormatsQuestion`, through `toolSchemas.validateToolQuestion`)
refuses, with the reason: fewer than 3 options or 2 correct choices (one is
multiple choice), `selectCount` ≠ the number of correct choices, a `[[id]]`
with no drop-down or box (or the reverse), a key that names nothing, a
single-use tile that is the only answer of two boxes, an `acceptedPlacements`
entry that does not fill every box, a row with no `correctColumn`, limits
(12 options, 8 drop-downs × 10 options, 24 tiles, 16 boxes, 12 rows × 4
columns), and the ids `__proto__`, `constructor`, `prototype`.

## Grading

Work shape v1. Ids are values, never keys, in the work AND in the tool's
draft: the tool-response contract drops any work key named like a verdict or
a key (`solution`, `score`, `correct`, …), and the server draft backup refuses
a whole record that carries one (`FORBIDDEN_DRAFT_KEYS`), so a drop-down an
author named "solution" would otherwise never be graded or backed up:

```
multiselect   { selected: [optionId, …] }
inlineChoice  { choices: [[dropdownId, optionId], …] }
tileBoxes     { placements: [[boxId, tileId], …] }
matchTable    { rows: [[rowId, columnId], …] }
```

- One part per drop-down, box or row (multiselect: one part, "Select TWO").
  Part labels and recorded responses are plain words (`$…$` removed).
- Each part's recorded **credit follows the rule** (`responseFormatsRecordedParts`):
  the attempt policy records the larger of the score and the parts' own
  credit, so under all or nothing a part carries credit only when the whole
  answer is right, and an incomplete answer's parts carry none. The ✓ / ✗ per
  part is kept for the screen.
- **Complete** means every part answered (multiselect: exactly `selectCount`
  selected). STAAR scores a partly completed answer as not complete:
  incomplete work is wrong with **score 0 under either rule**.
- **All or nothing** (default): a complete answer scores 1 when every part is
  right, else 0.
- **`perPart`**: a complete answer scores the share of right parts
  (multiselect: right selections ÷ `selectCount`).
- `acceptedPlacements` accepts another whole arrangement of tiles; it is never
  mixed box by box.
- A single-use tile in two boxes (only a tampered response) counts in the
  first; unknown ids are no answer; nothing throws (`malformed-response` is
  never needed: the model reads anything).

## Looks

The MathMaster look is the default. The STAAR look (Verdana/Arial 17 px,
#EBEBEB 195×27 drop-down with 36-px menu rows and an empty first row, 27-px
tiles at rgba(235,235,235,.7) with radius 3.4, 64×24 dashed boxes, a blue
dotted border on a placed answer, used tiles fading, 18-px square checkboxes on
shadowed answer cards, 30-px checkboxes centred in a #CCC-ruled table) is
switched on by any of:

- `presentation="staar"` on the component (a STAAR-mode host),
- `"presentation": "staar"` on the question,
- **`data-presentation="staar"` on any ancestor** — pure CSS, the hook a
  STAAR-mode screen (run B) sets once on its shell.

STAAR's exact 27/24-px control heights apply on a fine pointer (trackpad,
mouse); on a touch screen the platform's 44-px target rule stands. In the dark
theme the STAAR look keeps its shapes and sizes and takes the theme's dark tokens (light text on a dark page). STAAR's light palette is kept on purpose in `scripts/theme-token-baseline.json`.

## Access

- Multiselect: native checkboxes (invisible, covering each card) in a
  fieldset whose legend is the instruction; Space toggles.
- Drop-downs: the WAI-ARIA select-only combobox (Enter/Space/↓ open, ↑/↓/Home/End
  move, Enter chooses, Escape closes); its name says the current choice;
  options are typeset, so a native `<select>` was not used.
- Tiles: every tile and box is a button. Enter on a tile picks it up
  (`aria-pressed`), Enter on a box places it, Enter or Delete on a filled box
  empties it; each move is announced in a live region. Mouse users can drag.
- Table: each row is a native radio group (arrow keys move along the row);
  each radio is named "row: column".
- After a check, each part shows ✓ or ✗ with words for a screen reader. No
  marks and no verdict when outcomes are withheld (an exit ticket).
