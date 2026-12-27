# Only a class's own teacher changes its Path, pacing and skills

Box **b**: behind `OWN_CLASS_CHOICES` (`functions/shared/teachingSettingsSwitch.mjs`), which is off. The owner's yes to build it: Q587, 26 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** the browser saves the three shared documents as before, and the server's new action refuses before it reads anything.

**With it on:** one class's part is saved through the server, by that class's teacher. The documents and what reads them stay the same.

**The rules part** is a change of who may write (box **b**, sent apart): it goes live only after the switch.

Held by `tests/platform/classChoices.test.mjs`, `sharedSettingsStep3.test.mjs` and `tests/rules/securityReview20261128Rules.test.mjs`.
