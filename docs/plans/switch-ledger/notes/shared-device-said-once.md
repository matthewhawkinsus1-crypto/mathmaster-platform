# What a shared device keeps after a sign-out: things said or asked once (lane: support records)

Box **d**, a fix with no switch. Nobody sees a new word or a new screen.

**What was wrong:** some things are said or asked once and then remembered by the page or the browser, not by student. After one student, the next one could go without them: the "2 minutes" and "30 seconds left" warnings, "Assignment corrected", the late and closed notices above an assignment, "Why this step?" in a worked example. On a closed assignment they could be shown, for up to a minute, whether the student before them could use a Late Pass there.

**What changes:** what a module remembers for the person signed in is made with `forOnePerson` (`platform/runtime/personMemory.js`) and emptied when somebody else signs in on the page. The two notices kept in the browser's own storage are kept by student.

**What does not:** the same student is still told once. A notice put away before this change shows once more.

Held by `tests/platform/sharedDeviceSignOut.test.mjs`, `assignmentChromeWiring.test.mjs` and `assignmentContentVersionUi.test.mjs`.

**Also:** what the page itself noticed (time away, a copy, a link opened) starts afresh with each person.
