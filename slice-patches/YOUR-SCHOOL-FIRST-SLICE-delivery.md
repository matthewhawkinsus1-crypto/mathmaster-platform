# "Your school", first slice, behind a switch that is off

Owner's yes to build it: Q343, 23 December. Its merge and its switch are their own questions.

- Patch: `YOUR-SCHOOL-FIRST-SLICE.patch`, sha256 `769c21a5595b2d4164c821288bcdaae16c03be042f240030d09fe2e0c355ae4c`
- Base: tree `fd13f58afc3c1421b5789f76844d89d3fdd19274` (the end of the queue, then the standards' wording, then rows 236 and 233). Tree: `64617795e8ee1a70d5cfc2fdffa1fe088318ef7e`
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

- Ledger 0 (box b), lint 0. 3,339 related platform tests pass. **The full suite has not been run on this cut.**
- New: eight platform tests. Thirteen deliberate faults: twelve turned a test red at once. The thirteenth, periods left out of time order, did after the test was given such a day.
- New browser walk, `yourSchoolJourneys.mjs`, in CI: 84 checks pass on a laptop and a phone, light and dark. They cover the keyboard, axe, 44px buttons, sideways scroll, each button's screen, a failed read and Try again, and the demo school. No student's name or ID from the made-up roster is on the page, and no email. A teacher who is not the administrator does not get the page.
- The administrator tabs' keyboard check and the accessibility check of the administrator and access screens pass with the switch off.

## For the auditor to look at

- `tests/platform/helpers/appScreens.mjs`: one marker is rewritten. It proved the workspace runs Administration's module by matching `return administration.module.renderAdministration({`. The workspace now names that result and returns it, so that the page can be given its facts. The marker now asks for the call and the return of its result.
- `tests/browser/teacherWorkflow/fakeFunctions.js`: the stand-in gave the administrator no teacher accounts. It now gives the classes' teachers and the caller, in the shape the server sends.
- "Teacher accounts" counts accounts that are on. "Classes" leaves out archived ones.
