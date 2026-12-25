# A change that waits for the internet says so (lane: polish fixes)

Box **a**, a visible change with no switch. The owner approved the words (Q531). The merge waits for the owner's own yes.

**What was wrong:** with no internet, a change such as new bell times or closing Classwork neither saves nor fails. It waits on the teacher's computer and is sent when the connection returns. The screen said nothing, so the teacher could not tell.

**What changes, for a teacher:** a pop-up says "Not sent yet. It will be sent when the internet is back. Keep this page open." It comes at once when the computer knows it is offline, and after eight seconds when the Wi-Fi is on but nothing gets through. For bell times it can come later than that, because the saved times are read first. It stays ten seconds, like the other notices. Several changes made together get one notice. When the change is sent, the usual "saved" message comes.

**Where:** the Warm-Up, Classwork, Practice and DOL controls, "Release Feedback to Students", bell times, course settings, marking periods, folders, changing several lessons at once, attendance marks and support notes.

**What does not:** what is saved and when, the message when a change is refused, and what a student sees.

**Left as it is:** creating an assignment and editing its questions or dates, the weekly goal and pacing settings, the parent contact log, and Live Class's request to show a student's work. With no internet these still say nothing.

Held by `tests/platform/sayIfNotSent.test.mjs` and `tests/browser/teacherWorkflow/refusedControlsInWordsJourneys.mjs`.
