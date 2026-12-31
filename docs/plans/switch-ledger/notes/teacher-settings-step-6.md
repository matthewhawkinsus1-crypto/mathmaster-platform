# Teacher settings, step 6: the built-in AI proposes, the teacher decides

Box **b**: behind `TEACHING_SETTINGS_AI` (`functions/shared/teachingSettingsSwitch.mjs`), which is off and does nothing unless `TEACHING_SETTINGS` is on too. The owner's yes to build it: Q588 and Q589, and the owner's words of 30 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** the callable `proposeTeachingSettings` refuses before it reads a class or sends anything, `saveProposed` is refused, and the build is byte for byte its base.

Box **c**, no behaviour change: `saveTeachingSettings` in `functions/shared/teachingSettingsStore.mjs` is split into named checks so the AI's save runs the same ones. Same refusals, same words, same record. `functions/lib/config.js` gives out a list it already held.

Held by `tests/platform/teachingSettingsAi.test.mjs`, `tests/integration/teachingSettingsAi.test.mjs` and the settings tests that were there.
