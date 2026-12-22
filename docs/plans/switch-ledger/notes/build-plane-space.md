# Plane Space build lane: why each hunk is in its box

Design: `docs/plans/2026-12-22-tools-reimagined.md`, concept 1 ("Plane Space"). The owner said yes on 22 December 2026 (his answer to Q211).

The switch is `PLANE_SPACE` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. The build defines `globalThis.__PLANE_SPACE__` from it (`vite.config.js`).

Every hunk of this lane is box **b**: behind that switch, or a new file that only switched code loads.

## How "off changes nothing" was checked

1. `tests/platform/planeSpaceSwitch.test.mjs`: the build's value is the constant; the tool is in no registry; an item naming it cannot be validated; the server holds a submitted one (`plane-space-off`); nothing an off build must drop runs at import.
2. Two builds with the same fixed stamp (`VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z vite build --outDir <dir>`), one of `main` and one of `main` plus the slice, in checkouts set up alike. `diff -r` of the two folders prints nothing, the manifest included. The count of files is in the lane's page for each slice (`docs/handoffs/lanes/build-plane-space.md`).

## PLANE-SPACE-1-SWITCH: the switch and the registration

- `learningDesignSwitches.mjs`: the constant, `planeSpaceOn()` and `isPlaneSpaceItem()`.
- One switched line or block in each registry: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js` (the id, and the question check), `toolStatePersistence.js`, `workViewInventory.js`, `mobileToolProfiles.js`, `MathToolsLab.jsx` (a sample question), `questionValue.mjs`, `gradingManifest.mjs`, `toolGraders.mjs`. Each has an import of the constant or of a function called only in the switched branch; the build drops both.
- `submissionIngestion.mjs`: while the switch is off, a submitted Plane Space item is held for the teacher. No question of today's is one: the tool schema refuses the id while off.
- New files, loaded only by switched code: `toolMath/planeSpace/planeSpaceMath.mjs` (tests: `tests/tools/planeSpaceMath.test.mjs`), `serverGrading/declarations/planeSpace.mjs`, `serverGrading/tools/planeSpace.mjs`, `src/tools/planeSpace/PlaneSpace.jsx`, `planeSpaceToolLoader.js`, `planeSpacePersistence.js`.
- With the switch on: `tests/platform/planeSpaceRegistration.test.mjs`.
