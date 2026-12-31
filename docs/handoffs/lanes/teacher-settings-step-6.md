# Lane: Teacher settings, step 6: the built-in AI proposes, the teacher decides

The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, part 5. The owner's yes: Q588 (the teacher presses the button every time) and Q589 (everything can be changed by hand too). **It ships switched off. Turning it on is its own question.**

## What it does

On "How new lessons start", a teacher types what they want: "Give my Algebra 1 classes a week for late work." The page answers with a table: the setting, Now, New. Nothing is saved until the teacher presses **Make these changes**. The change is then in "What changed", marked "You, with MathMaster's AI", with Undo.

| Part | File |
| --- | --- |
| The switch, `TEACHING_SETTINGS_AI`, off; needs `TEACHING_SETTINGS` | `functions/shared/teachingSettingsSwitch.mjs` |
| What is sent, what is accepted back, and the words on the screen | `functions/shared/teachingSettingsProposal.mjs` |
| Asking: the checks, the money, the day's limit | `functions/lib/teachingSettingsProposalRun.js` |
| The two calls | `functions/teachingSettingsFunctions.js` (`proposeTeachingSettings`; `teachingSettings`, action `saveProposed`) |
| The save, class by class, all or none | `saveProposedTeachingSettings` in `functions/shared/teachingSettingsStore.mjs` |
| The screen, loaded only while the switch is on | `src/components/teacher/startingValues/ProposeSettings.jsx` |

## What holds it

- **It reads the one settings list.** A setting added to `teachingSettings.mjs` or `lessonRules.mjs` is offered with no other work.
- **The AI cannot save.** It answers a list. "Now", "New" and every sentence come from MathMaster, not from the AI.
- **Never a setting about a student's plan.** One marked `aboutPlans: true`, or whose words speak of a plan, accommodation, modification, support, IEP or 504, is not sent, not accepted back, and refused when saved. **Mark such a setting; the words are the second lock.**
- **Never a grade already given.** Settings only say how new lessons start.
- **Only the teacher asking.** The classes are the ones whose teacher they are, checked again when saving.
- **If anything was changed in between, nothing is saved**, and the new Now is shown. Several classes are changed together or not at all.
- **A student's name on the teacher's rosters is not sent.** The words are compared with those names, and in doubt nothing is sent: "Grace" and "grace", "Will" and "will", "Jamals" and "Jamal's". Only the words no request can do without (my, day, give, late and the like) count as a name just when they have a capital. **What can still be sent:** a misspelled name, a nickname, a name not on the roster, and such a word typed small for a student ("give day nine days").
- **What is sent:** the settings, this teacher's choices, the names and courses of their classes, and the words. The words are not stored or logged.
- **It is paid for like the rest:** inside the district's month, the kill switch and the district's AI switch. Sixty requests a day for one teacher.

## Before it is turned on

`TEACHING_SETTINGS` on; the Anthropic key set by the owner; `platformSettings/aiProvider` set to Anthropic; and a check of real answers, which these tests cannot give: the AI in them is a stand-in.
