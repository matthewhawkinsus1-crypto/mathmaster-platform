# "Your school", first slice, behind a switch that is off

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `e98172c08aa8862cb810c9da40c9c6b4bbf501fa89984864462d9361a7686379`. Base tree `8c389b0c27b55b36e0d59d5d19c16381e15a6de0`, result tree `8acaf4d3a5475b568b7af8ad0085c5ab4b741376`. Against the cut before, what differs is the ledger's note, which now names Q406; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Owner's yes to build it: Q343, 23 December. Owner's yes to merge it, switch off, when green, behind the skill cards: Q406, 24 December. Turning it on is its own question.

- Patch: `YOUR-SCHOOL-FIRST-SLICE.patch`, sha256 `e98172c08aa8862cb810c9da40c9c6b4bbf501fa89984864462d9361a7686379`
- Base: after the Question bench and the skill cards, tree `a198ffbee4dbc82688d4979565e8497ead6df820`. Tree: `eb78a4835a08ba847e20f29cf7d9a350aa5084b2`
- It replaces `769c21a5`, cut before row 480 and the bench. Audit eleven took that cut **with two changes**, both made here:
  - A button pressed with Enter dropped the focus to the top of the page. The focus now goes to the screen it opened. With that taken out, 16 checks fail.
  - The check that a plain teacher cannot open the page could not fail. It now looks for the way in on their Home as well as the address. With the gate opened on purpose, both of its checks fail on every screen size.
- **Audit eleven on this cut: take, when the full suite on its tree is clean.** Not checked: what a screen reader says on landing, and a real server.
- Pictures: `YOUR-SCHOOL-shots/`. Design: `docs/plans/2026-12-23-school-page-design.md`

## With the switch off (as shipped)

Nothing changes. The built files are the same as the base's, byte for byte (`diff -r` of two exact builds). Nothing is added to the first load.

## With it on

The root administrator has a new first tab in Administration, "Your school". It says:

- the time zone, the current marking period, the periods in a day, and today's bells;
- how many classes, teacher accounts and students there are;
- what is missing, one line each, with a button to the screen that sets it.

It says "Not set yet" for a fact nobody has recorded. The demo school shows its name and "Demo school: made-up people". The page changes nothing and shows no person. Administration still opens on Classes & rosters, where the crash alert is.

It reads the list Classes & rosters already reads, once, and keeps only the counts. No new server function, rule, role or stored record.

## Where it differs from the design

- **No marking-period dates.** The design promised them. MathMaster records a marking period's name and not its dates.
- **The school's name says "Not set yet"** at a real school. Nothing stores one, and this slice adds no place to type it.

## Checks

- Ledger 0 (box b), lint 0. 3,232 related platform tests pass. **Full platform suite on this cut, tree `eb78a4835a08`: 22,731 tests, 22,729 pass, 0 fail, 2 skipped.** Main has moved since, so it is cut and run again on the final queue end.
- New: eight platform tests. Thirteen deliberate faults: twelve turned a test red at once. The thirteenth, periods left out of time order, did after the test was given such a day.
- New browser walk, `yourSchoolJourneys.mjs`, in CI: 104 checks pass on a laptop and a phone, light and dark. They cover the keyboard, axe, 44px buttons, sideways scroll, each button's screen and where the focus lands, a failed read and Try again, and the demo school. No student's name or ID from the made-up roster is on the page, and no email. A teacher who is not the administrator does not get the page.
- The administrator tabs' keyboard check and the accessibility check of the administrator and access screens pass with the switch off.

## For the auditor to look at

- `tests/platform/helpers/appScreens.mjs`: one marker is rewritten. It proved the workspace runs Administration's module by matching `return administration.module.renderAdministration({`. The workspace now names that result and returns it, so that the page can be given its facts. The marker now asks for the call, the one line of the switch, and the return of the result. Audit eleven: as strict as before; the one line it left free is now pinned.
- `tests/browser/teacherWorkflow/fakeFunctions.js`: the stand-in gave the administrator no teacher accounts. It now gives the classes' teachers and the caller, in the shape the server sends.
- "Teacher accounts" counts accounts that are on. "Classes" leaves out archived ones.
