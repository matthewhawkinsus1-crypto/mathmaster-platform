# Teacher settings, graded notes and the built-in helper (lane: teacher settings, notes and helper)

The lane's page: `docs/handoffs/lanes/teacher-settings-notes-helper.md`.

## Piece C: the Classic view reaches "How new lessons start"

The switch: `CLASSIC_STARTING_VALUES` in `functions/shared/teacherSettingsSurfaceSwitch.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__CLASSIC_STARTING_VALUES__` from it. It needs `TEACHING_SETTINGS`.

Every hunk is box **b**. Off, the Classic view's Class and Bell Schedule screen is the heading and the settings it had, and the built site is byte for byte the base's (866 files compared with the build's stamp held fixed). On, a row under the heading opens the page the new view's Class settings already opens. The page, what it saves and who may save it do not change.

- `functions/shared/teacherSettingsSurfaceSwitch.mjs` (new): the switch.
- `src/components/teacher/startingValues/ClassicStartingValuesRow.jsx` and `classicStartingValuesWords.js` (new): the row and its words. Loaded by nothing while the switch is off.
- `src/app/teacher/TeacherWorkspace.jsx`: the row, loaded when it is drawn, behind the switch; off, the heading alone as before.

`vite.config.js` gains the switch's import and its one define line. That file is outside `functions/` and `src/`, so it has no record here.

Held by `tests/platform/classicStartingValues.test.mjs`; walked in a real browser by `tests/browser/teacherWorkflow/classicStartingValuesJourneys.mjs`.
