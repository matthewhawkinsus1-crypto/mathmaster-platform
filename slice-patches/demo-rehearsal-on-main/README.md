# The demo district's rehearsal, on today's main

**31 December 2026. It passes 13 of 13 on main `06614a7ee2e2` with the export's mend, with a wrong guess at a student ID planted before the export.** Emulators and made-up people only. Nothing here touched a real project.

**One thing must change on main before the demo's people sign in: `readDistrictSettings` is still off there.** See "What main lacks".

## The patch

| Order | Patch | sha256 | Tree after |
|---|---|---|---|
| base | main `06614a7ee2e262f35416b854c05e9f2f1dfc14c1` | | |
| first | `export-complete-beside-a-wrong-guess-4.patch` (the CI repair lane's) | `3563b7eaab0c5015fd76864999abdcd87078fd337e852c0b81108977e05783f8` | `bec6fcffafd0f531f5205eb3d72fa2e84dd5cc14` |
| then | `01-the-rehearsal-on-main.patch` | `961284656d286d91c945446acf5c40a24239eb37d8b3d4587bf76825b874388c` | `6578107f766fe0618d2cc56e834125e122242e1c` |

Tests only. It adds six files and one line, and changes no code that ships:

- `tests/integration/demoDistrictRehearsal/demoDistrict.test.mjs`
- `tests/integration/demoDistrictRehearsal/laterSwitchesOn.mjs`
- `tests/integration/demoDistrictRehearsal/demo-district.profile.json`
- `tests/integration/demoDistrictRehearsal/demo-people.first-run.json`
- `tests/integration/demoDistrictRehearsal/firebase.json`
- `tests/integration/demoDistrictRehearsal/storage.rules`
- `package.json`: the command `test:demo-district-rehearsal:emulator`

Everything else the rehearsal uses (the people tool, the demo's own settings, the undo, the export, the administrator held to their district) is already on main.

Two of the files differ from this lane's older copies:

- **`laterSwitchesOn.mjs`** no longer names `SCREENS_FOLLOW_DISTRICT`. Main has no such switch, and the hook stops at a switch it cannot find. Nothing the rehearsal runs reads it.
- **`demoDistrict.test.mjs`** now also holds the export's and the certificate's own words about the guess.

## The wrong guess

It is made the real way: somebody signs in with a student ID nobody has. The server counts it in `authThrottle` with no district. One is made before the first export. A second is made in the last test, while a visiting group uses the demo.

In each of the five full ways back the test holds that:

- the export says complete, and says it left the guess in no district's export;
- the readback passes;
- both deletions run: 93 records and 6 sign-in accounts the first time;
- the certificate names what was left;
- the guess is byte for byte as it was afterwards, and so is district one.

## The runs

| What was run | Result |
|---|---|
| With the mend, nothing planted | 13 of 13 |
| **With the mend, the wrong guess planted** | **13 of 13** |
| The same without the mend | 10 of 13. The export says NOT COMPLETE because of the guess, and tests 10, 11 and 12 fail |
| With the mend, main's switches exactly as shipped | 12 of 13. Test 3 fails: see below |
| The same with only `readDistrictSettings` on | 13 of 13 |

Also: 733 platform tests of the districts, the demo and the operator's tools, none failing; the switch ledger is clean; lint has warnings and no errors in these files.

## What main lacks

1. **`readDistrictSettings` is off, and `OWN_SETTINGS` is `saveBoth`.** With them so, the server's functions read district one's bell schedule and other shared settings for the demo. That is what fails test 3. Turning on the server's half alone cures it in this rehearsal. `docs/plans/2026-12-26-shared-settings-by-district.md` says both go on together (step 6), **before the demo's record** (step 10). This finding agrees with that order.
2. **The demo's own screens are not on main** (`slice-patches/demo-district-on-r2/`, 01 to 06). The rehearsal does not need them. A visitor does: without them, screens name tools the demo does not have. They need cutting again: 01 already clashes on today's main in `vite.config.js` and two ledger pages. 02 to 06 were not tried.
3. **Patch 07 in that folder is not needed any more.** The export's mend does its work.
4. **The rehearsal is not in the CI lists on main.** This patch does not add it: that needs the owner's own yes. It would take one step and one pinned line, and ran 2 minutes 48 seconds here.

## On the second settings release, as shipped

Main merged with `a1962d8f28ff` (pull request 1041, tree `64c2a6711931`), then the mend, then this patch (tree `0dfbd7659408`): **13 of 13 with the stand-in for the switches cut out.** That release closes point 1 above. The screens of point 2 are cut again in `slice-patches/demo-screens-on-second-settings/`.

## Not run

- The whole platform suite on this tree.
- The sweep of the callables and the browser walk of the demo. They were last run on the older main.
- Anything on a real project. Google's own console, where the teachers' passwords are changed by hand, has no emulator.
