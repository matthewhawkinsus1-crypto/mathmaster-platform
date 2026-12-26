# Try it: the new student view's question frame

Everything here is made up: the school, the students and every number. Nothing
is signed in to and nothing leaves your computer.

## Start it

From the repository, on `claude/lane-student-view-question-frame`:

```
npm ci
npx vite --config tests/browser/teacherWorkflow/newStudentView.vite.config.mjs --host 127.0.0.1 --port 5290 --strictPort
```

That server has the new view's switch forced on. The app's own switch stays off.

1. Open this once. It fills the made-up school and signs in a made-up student
   (open it again to start over):
   <http://127.0.0.1:5290/tests/browser/teacherWorkflow/index.html?as=student&studentId=910004&questions=formats&server=1&p3StartMin=20&studentView=new&reset=1>
2. Then open a question. Every address is
   `http://127.0.0.1:5290/assignments/a-today/PLACE?as=student&studentId=910004&questions=formats&server=1&p3StartMin=20&studentView=new`
   with `PLACE` from the table. Or open the first and use **Next**.

| PLACE | The question | How to answer it, by keyboard |
| --- | --- | --- |
| `classwork/1` | Typed | `2`, Next part, `5`, Submit |
| `classwork/2` | One choice | arrow keys to y = 4x + 1, Space, Submit |
| `classwork/3` | Select two | Space on y = 3x − 4 and on 3x − y = 4, Submit |
| `classwork/4` | Drop-down | Enter, arrows to "is parallel to", Enter, Submit |
| `classwork/5` | Tiles in boxes | Enter on −5, then on the top box; 2, then the bottom box; Submit |
| `classwork/6` | Table | Space on "In" for (3, 4) and "Not in" for (0, 7), Submit |
| `classwork/7` | Graph a line | on the plane, arrows to (0, 3), Enter, to (1, 1), Enter, Submit |
| `classwork/8` | Step by step | − 7 on both sides, cross out, 24; ÷ 4, cross out, 6; Submit |
| `classwork/9` | In steps | 12, 10, 8, 6, 4, 2, 0 in the table, then Next step |
| `practice/1` | STAAR screen | notepad and line reader; `11` |

## The tools

- **Laptop** (a window 1200px wide or more): Scratchpad, Calculator, Notes, Hint and More are
  beside the work. `classwork/1` has the graphing calculator and References.
  `classwork/2` allows no calculator, and says so.
- **Phone**: make the window 390px wide and 844px tall. The tools are behind
  **Tools**, in the bar at the bottom.
- **Notepad and line reader**: `practice/1`. A STAAR section keeps today's STAAR
  screen.
- **Full screen**: the last button of the strip; on a phone, in Tools. Escape
  or the same button leaves it.

Other things to try: `studentId=910005` has large text, high contrast and read-aloud, and dark mode
follows your computer. Put `classic=1` in place of `studentView=new` for today's
view of the same question.

## The check that does all this by keyboard

```
node tests/browser/newStudentViewQuestion.mjs
```

It starts and stops its own server on port 5290, so stop yours first.
