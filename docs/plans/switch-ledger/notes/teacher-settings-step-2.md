# Teacher settings, step 2: the rules on the lesson

Box **b**: behind `LESSON_RULES` (`functions/shared/teachingSettingsSwitch.mjs`), which is off. The owner's yes to build it: Q576, 26 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** the one new trigger ends before it asks for the database, and every lesson has today's rules, whatever is stored on it. Two lines act whatever the switch says, and only on a field that nothing writes while it is off: a copy of a lesson leaves `lessonRules` behind, and `firestore.rules` refuses it from a browser.

**With it on:** when a lesson is given to a class, the server writes that class's rules onto it, once, as they stood at that moment. A rule changed later never touches a lesson already given. A class with no choice, a lesson given before, and a lesson with a Test have no copy, and that means today's rules for good.

**What does not change:** no grade, no date, no screen. No rule can be chosen until steps 4 and 5, and nothing acts on one.

Held by `tests/platform/lessonRules.test.mjs`, `lessonRulesHeldToday.test.mjs`, `tests/integration/recordDistrict` (the real trigger on the emulator) and `tests/rules/attendanceHistoryAuthorizationRules.test.mjs`.
