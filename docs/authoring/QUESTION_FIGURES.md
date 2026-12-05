# Drawn question figures (`figure`)

An optional `figure` on a V5 question draws a simple black line figure above
the question's answer boxes, in the STAAR style: vertex letters outside the
shape, side labels at each side's midpoint outside the shape, angle arcs with
their labels inside the angle, italic variables and a true minus sign.

- **A picture only.** Nothing about grading reads it.
- **Question Family parameters work in labels.** `"{{c}}"` or
  `"{{k}}(x − {{d}})"` is filled with the same numbers as the prompt, so every
  student's figure shows their own numbers. The proportions never follow the
  numbers; add `"notToScale": true` for STAAR's "Not drawn to scale" note.
- **`accessibleDescription` is required.** It is what a screen reader says
  instead of the picture and what Read aloud reads. Pre-Flight refuses a figure
  without one. Write it with the same placeholders as the labels.
- **Labels are short:** at most 18 characters (a placeholder counts as two).
- **Where it shows:** questions that open as typed answers or choices
  (`multipleResponses` / `responses`, choices, and the other answer-box
  graders). On a question that opens in a rich tool (Step Algebra, a graphing
  tool, a workflow) Pre-Flight refuses the figure, because that screen would
  not show it.
- It prints on worksheets and opens in Work View with the rest of the question.

Code: `src/platform/figures/questionFigure.js` (rules and layout),
`src/platform/figures/figureSvg.js` (the SVG),
`src/components/question/QuestionFigure.jsx` (the screen).

## Polygons

`vertices` lists the vertex letters in order around the shape. Without
coordinates, MathMaster uses a preset with sensible proportions:

| `type` | Vertices | Preset |
| --- | --- | --- |
| `triangle` | 3 | first vertex at the top, then bottom right, bottom left |
| `rightTriangle` | 3 | the right angle at `rightAngles[0]`, else at the middle letter, marked automatically |
| `rectangle`, `square`, `parallelogram`, `trapezoid` | 4 | first vertex top left, clockwise (AB is the top side) |
| `polygon` | 3–8 | a regular polygon, first vertex at the top |

Optional fields (a side is named by its two letters, in either order: `JL` or `LJ`):

| Field | Example | Draws |
| --- | --- | --- |
| `sides` | `{ "JK": "x", "JL": "3(x − 2)" }` | a label outside each named side |
| `angles` | `{ "A": "(2x + 10)°" }` | an arc and label inside the angle at each named vertex |
| `rightAngles` | `["B"]` | a square corner mark |
| `ticks` | `{ "AB": 1, "CD": 1 }` | 1–3 tick marks; sides with the same count are congruent |
| `parallel` | `{ "AB": 1, "DC": 1 }` | 1–3 arrowheads pointing from the first letter to the second |
| `notToScale` | `true` | "Not drawn to scale" under the figure |

For your own proportions give every vertex coordinates (math axes, y up; any
scale): `"vertices": [{ "name": "A", "x": 0, "y": 0 }, { "name": "B", "x": 6, "y": 0 }, …]`.

### Triangle (perimeter, with Question Family parameters)

```json
"figure": {
  "type": "triangle",
  "vertices": ["J", "K", "L"],
  "sides": { "JK": "x", "KL": "{{c}}", "JL": "{{k}}(x − {{d}})" },
  "notToScale": true,
  "accessibleDescription": "Triangle JKL. Side JK is labeled x, side KL is labeled {{c}}, and side JL is labeled {{k}}(x − {{d}})."
}
```

### Right triangle

```json
"figure": {
  "type": "rightTriangle",
  "vertices": ["A", "B", "C"],
  "sides": { "AB": "6", "BC": "8", "AC": "x" },
  "accessibleDescription": "Right triangle ABC with the right angle at B. Leg AB is 6, leg BC is 8 and hypotenuse AC is x."
}
```

### Rectangle

```json
"figure": {
  "type": "rectangle",
  "vertices": ["A", "B", "C", "D"],
  "sides": { "AB": "2x + 5", "BC": "x − 1" },
  "rightAngles": ["A", "B", "C", "D"],
  "accessibleDescription": "Rectangle ABCD. The top side AB is labeled 2x + 5 and the right side BC is labeled x − 1."
}
```

### Square

```json
"figure": {
  "type": "square",
  "vertices": ["P", "Q", "R", "S"],
  "sides": { "PQ": "3x − 4" },
  "ticks": { "PQ": 1, "QR": 1, "RS": 1, "SP": 1 },
  "accessibleDescription": "Square PQRS with all four sides marked equal. Side PQ is labeled 3x − 4."
}
```

### Parallelogram

```json
"figure": {
  "type": "parallelogram",
  "vertices": ["P", "Q", "R", "S"],
  "sides": { "PQ": "4x", "QR": "12" },
  "parallel": { "PQ": 1, "SR": 1, "QR": 2, "PS": 2 },
  "accessibleDescription": "Parallelogram PQRS. Side PQ is labeled 4x and side QR is labeled 12."
}
```

### Trapezoid

```json
"figure": {
  "type": "trapezoid",
  "vertices": ["A", "B", "C", "D"],
  "sides": { "AB": "x", "DC": "2x − 4", "AD": "9", "BC": "9" },
  "parallel": { "AB": 1, "DC": 1 },
  "ticks": { "AD": 1, "BC": 1 },
  "accessibleDescription": "Trapezoid ABCD with AB parallel to DC. AB is x, DC is 2x − 4, and the legs AD and BC are both 9."
}
```

### A triangle's interior angles

```json
"figure": {
  "type": "triangle",
  "vertices": ["A", "B", "C"],
  "angles": { "A": "(2x + 10)°", "B": "(3x)°", "C": "50°" },
  "notToScale": true,
  "accessibleDescription": "Triangle ABC. Angle A is (2x + 10) degrees, angle B is 3x degrees and angle C is 50 degrees."
}
```

### General polygon

```json
"figure": {
  "type": "polygon",
  "vertices": ["A", "B", "C", "D", "E"],
  "sides": { "AB": "x", "BC": "x + 2" },
  "accessibleDescription": "Pentagon ABCDE. Side AB is x and side BC is x + 2."
}
```

## Angle diagrams

`vertexLabel` (one letter) and `rayLabels` (one letter per ray end) are optional.

### Angles on a straight line (supplementary)

`angles`: 2 or 3 labels, left to right. `split` (optional) sets the drawn sizes
in degrees, adding to 180; it only changes the look.

```json
"figure": {
  "type": "anglesOnLine",
  "angles": ["(2x + 10)°", "(3x − 5)°"],
  "vertexLabel": "B",
  "rayLabels": ["A", "D", "C"],
  "notToScale": true,
  "accessibleDescription": "Line AC with point B on it. Ray BD makes angle ABD, labeled (2x + 10) degrees, and angle DBC, labeled (3x − 5) degrees."
}
```

`rayLabels` run left to right: the left end of the line, each ray, the right end.

### Vertical angles

Two crossing lines. `angles` labels any of `left`, `top`, `right`, `bottom`.
`crossing` (optional, 30–150, default 60) is the drawn size of the left and
right angles.

```json
"figure": {
  "type": "verticalAngles",
  "angles": { "left": "(3x + 5)°", "right": "(5x − 15)°" },
  "accessibleDescription": "Two lines cross. The left angle is labeled (3x + 5) degrees and the right angle, vertical to it, is labeled (5x − 15) degrees."
}
```

### Complementary angles

A right angle (marked) split by a ray. `angles`: 2 labels, upper then lower.
`split` (optional) adds to 90.

```json
"figure": {
  "type": "complementaryAngles",
  "angles": ["(x + 20)°", "(2x)°"],
  "accessibleDescription": "A right angle split by a ray into an upper angle labeled (x + 20) degrees and a lower angle labeled 2x degrees."
}
```

## Circle

One of `radius` or `diameter` (or neither); `center` is an optional letter.

```json
"figure": {
  "type": "circle",
  "radius": "7 cm",
  "center": "O",
  "accessibleDescription": "A circle with center O and a radius labeled 7 centimeters."
}
```

## What Pre-Flight refuses

- no `accessibleDescription`;
- an unknown `type`, missing or repeated vertices, the wrong number of vertices;
- a label for a side, angle or right angle that is not part of the shape
  (the message lists the real ones);
- a label over 18 characters, or an empty one;
- coordinates on some vertices but not all, on one line, or crossing sides;
- an angle label with no room near its own corner, which would sit on another
  label or nearer another angle (shorten it, or give coordinates that make the
  angle wider);
- a figure on a question that opens in a tool that does not show figures.

On a concave polygon, an angle at a notch is the reflex interior angle: its arc
goes the long way round and its label sits inside the shape.

A question without `figure` is judged exactly as before.
