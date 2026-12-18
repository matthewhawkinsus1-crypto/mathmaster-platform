# Classroom faults (lane: classroom faults)

Plan: `docs/plans/2026-12-18-five-classroom-faults.md`. The owner accepted the plan's suggestions on 2026-12-18.

## CF1: typing x twice stays xx, + then - stays +-

Seven hunks, all box **a (owner-approved visible change)**, in `src/MathInput.jsx`, `src/components/CalculatorPanel.jsx`, `src/components/assessment/SecureMathAnswerField.jsx` and the new `src/platform/math/mathInlineShortcuts.js`.

MathLive 0.110 turns `xx` into × and `+-` into ± as the second character lands, and one Backspace then removes the symbol and both typed characters. Every math field a student types in now drops those two pairs from MathLive's own shortcut table (`dropTypingTraps`); the secure field rebuilds its table without them (`withoutTypingTraps`) before adding its "and" and "or". Every other default stays: `*` → `\cdot` and `pi` → π still turn into the symbol. `<=`, `>=` and `!=` are defaults too but have never fired in MathInput (typing `=` runs a command, and MathLive drops its shortcut buffer on any command), so they stay as typed, as on main; every grader reads them as ≤, ≥, ≠.

It acts with every switch off: it is the visible change the owner asked for, and it is browser only. A student who wants × or ± uses the keypad key. Nothing joins the first load: the helper is a few lines imported by the components that already load MathLive.

Tests: `tests/browser/mathEntryContract.mjs`, its "TYPING SHORTCUTS" answer cases and the two calculator typing cases (red on main: `2xx` held `2\times`, `x+-3` held `x\pm3`, a Backspace after either left `2` and `x`; green with the change; the calculator cases go red alone when its call is removed), and `tests/platform/mathInlineShortcuts.test.mjs` for the table and the wiring (each component's call removed alone turns it red).

## CF2: each start writes down how far it got, on this device only

Eighteen hunks, all box **a (owner-approved visible change)**, in `src/main.jsx`, `src/auth/AuthProvider.jsx`, `src/App.jsx`, `src/platform/runtime/clientDiagnostics.js` and the new `src/platform/runtime/startupStages.js`.

Fault 3: a Chromebook powered off mid-session sometimes will not start MathMaster again until Chrome's site data is cleared, and nothing records which wait never answered. Each stage a start passes (the page, Firebase Auth's answer, the token's claims, a teacher's role, the session, the workspace and each of its reads, or the failure with its error code) is written at once to this browser's localStorage `mm:startup-stages`: one line for this start, and `mm:startup-stages-before` keeps the start before it, so a start that stuck is still there when the next one runs. Nothing is sent anywhere: no server function, no crash reporter (it does not go through `recordClientDiagnostic`, which counts on the server), no Firestore. The visible part is "Copy details for your teacher", whose text now ends with both starts; DevTools shows the two keys.

What a line holds: the start's time to the second and each stage word with milliseconds since the page began. A detail is kept only when it is lowercase letters, - and / (a role, an error code); anything else is "other", so no id, email or name can be stored. Every write is in a try/catch: a storage that will not answer costs the start nothing.

It acts with every switch off: it is the measurement the owner asked for before any start-up deadline is set. First load, gzip, against its base (main 3873c6ac with #821 and #822 merged, tree 4807bc9d): signIn +50 bytes, studentHome +95, teacherHome +90; the owner accepted up to 0.1 KB (2026-12-18). Only the recorder is on the first load, and the stage words are short; the first cut, with a last-5 list and a console reader, was about +0.5 KB.

Tests: `tests/platform/startupStages.test.mjs` (order and timing, the start before kept so a stuck start is readable by the next, detail words, every stage a literal word at its call site, a line that stops growing and a throwing storage, no network, each mark after the wait it names, the copied details).
