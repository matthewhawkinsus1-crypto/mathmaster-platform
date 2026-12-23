# ROW-194: a lesson in a class with no Google Classroom link

Polish walk row 194. No server change, no Firestore read added.

**The integrator, 16:58 UTC: the owner said yes (Q322). Open as #960.** `ROWS-517-194-518-519-520-Q322-notes.patch` lands last there and puts that in the ledger.

**For the owner:** when a lesson is assigned to a class that is not linked to Google Classroom, the message now says that it was assigned. Before, it read as a failure.

| | |
| --- | --- |
| Patch | `ROW-194-classroom-not-linked-notice.patch` |
| sha256 | `356d05cca01d654538c2f4cf813f7a04e90ff85042d01bc79c96b78d988a8465` |
| Base | `main` `0d0883f23` |
| Resulting tree | `a196349a467c6c241f183795941228c8ba5f8e3a` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Message after assigning | Warning: "MathMaster assignment published; Classroom needs a mapping. (Lesson) was assigned in MathMaster, but no saved Google Classroom mapping matches Period 1. Map that class once in Google Classroom Manager and publish/retry there." | Notice: "Assigned in MathMaster. “(Lesson)” was not posted in Google Classroom, because no Google Classroom class is linked to Period 1. To post it there too, link the class in Google Classroom Manager." |
| Teacher guide, what you may see | "It says Google Classroom needs a mapping." | "It says the lesson was not posted in Google Classroom." |
| Teacher guide, what to do | "Your students have the lesson in MathMaster. It was only not posted in Google Classroom, because that class is not linked to one." | "Your students have the lesson in MathMaster. That class is not linked to a Google Classroom class." |

Pictures: `ROW-194-shots/`.

## Checks

- `tests/browser/teacherWorkflow/honorsCcmrJourneys.mjs`, ready: passes at 1366 and 390; on main's code 2 findings at each size. There is no unit test of the message.
- 2,871 related platform tests pass.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -21 / 0 bytes, teacher Home -34 / 0, sign-in -3 / 0.
- Full platform suite, on the five rows joined (517, 194, 518, 519, 520; tree `d1aab40969c6` on main `0d0883f23`): 22,293 tests, 22,291 pass, 0 fail, 2 skipped (the two always skipped).


## Meets another patch

`PUBLISHED-COMES-FIRST` (row 115, polish fixes lane) wraps this same message, so whichever lands second conflicts in `workspaceAssignmentActions.js` and its ledger record. To join them, keep that patch's `classroomNotices.push(() => ...)` around this patch's `toastInfo(...)`. The notice then comes after "Published". One check in its driver, `publishedComesFirstJourneys.mjs`, expects "Classroom needs a mapping" and must expect "Assigned in MathMaster". Build the join on that lane's landing file, `landing-five-to-twelve/01-BATCH-FIVE.patch` (`6787c4fd`, on `claude/lane-polish-fixes`), which that lane reports applies cleanly on main `0d0883f23`. If row 194 lands first, the polish fixes lane makes the join; if it lands second, this lane does. The joined version has not been built or tested.

## Not checked

- A post that Google Classroom itself refuses keeps its warning. It was not looked at again.
- Dark mode, a real Google Classroom, a screen reader.
