# Teacher settings, step 5: what a Late Pass does

Box **b**: behind `LATE_PASS_CHOICES` (`functions/shared/teachingSettingsSwitch.mjs`), which is off. The owner's yes to build it: Q581 to Q583, 26 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** whatever a class has stored, a pass reopens closed Classwork and Practice for 24 hours, the choices are neither drawn nor saved, and the build is byte for byte step 4's. Some server lines act whatever the switch says, and only on fields nothing writes while it is off: `opens`, `reopened` and `onTimeUntil` in a student's `latePass` marker.

**With it on:** a class can choose what a pass does, for how long, and in which of the two sections. A class that chose nothing gives the same answer, window and record as today.

Held by `tests/platform/latePassChoices.test.mjs` and the Late Pass tests that were there.
