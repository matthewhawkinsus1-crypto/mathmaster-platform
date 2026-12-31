# The new student view, on a phone: Submit is in sight as a question opens

Box **b**: rules in the new student view's own stylesheet for My Path and Recovery, loaded only with that view, and its switch (`NEW_STUDENT_VIEW`) is off. Nothing changes for any school today.

On a phone a question is laid out one screen tall. In an assignment nothing stands above it. In a My Path session, a Recovery and a Recovery's practice, the page's own heading does, so the question's bar, with Submit or Save answer, waited past the bottom of the screen under a blank stretch: at 1,037 to 1,194 pixels on an 844 tall phone. In the new view the question is now as tall as its work and the bar stays at the bottom of the screen when the work is longer.

**Today's view has the same fault** and is not changed here: that is a change students would see, for the owner to decide.

**Held by:** a check in `tests/browser/newStudentViewPlaces.mjs`, which CI runs: the answer's box and Submit under it are both on the screen as the question opens. All six (three places, light and dark) fail without the rules.
