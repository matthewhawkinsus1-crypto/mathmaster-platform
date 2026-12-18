# Classroom faults (lane: classroom faults)

Plan: `docs/plans/2026-12-18-five-classroom-faults.md`. The owner accepted the plan's suggestions on 2026-12-18.

## CF1: typing x twice stays xx, + then - stays +-

Seven hunks, all box **a (owner-approved visible change)**, in `src/MathInput.jsx`, `src/components/CalculatorPanel.jsx`, `src/components/assessment/SecureMathAnswerField.jsx` and the new `src/platform/math/mathInlineShortcuts.js`.

MathLive 0.110 turns `xx` into × and `+-` into ± as the second character lands, and one Backspace then removes the symbol and both typed characters. Every math field a student types in now drops those two pairs from MathLive's own shortcut table (`dropTypingTraps`); the secure field rebuilds its table without them (`withoutTypingTraps`) before adding its "and" and "or". Every other default stays: `*` → `\cdot` and `pi` → π still turn into the symbol. `<=`, `>=` and `!=` are defaults too but have never fired in MathInput (typing `=` runs a command, and MathLive drops its shortcut buffer on any command), so they stay as typed, as on main; every grader reads them as ≤, ≥, ≠.

It acts with every switch off: it is the visible change the owner asked for, and it is browser only. A student who wants × or ± uses the keypad key. Nothing joins the first load: the helper is a few lines imported by the components that already load MathLive.

Tests: `tests/browser/mathEntryContract.mjs`, its "TYPING SHORTCUTS" answer cases and the two calculator typing cases (red on main: `2xx` held `2\times`, `x+-3` held `x\pm3`, a Backspace after either left `2` and `x`; green with the change; the calculator cases go red alone when its call is removed), and `tests/platform/mathInlineShortcuts.test.mjs` for the table and the wiring (each component's call removed alone turns it red).
