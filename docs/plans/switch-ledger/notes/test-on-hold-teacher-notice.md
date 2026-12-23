# A Test on hold says so to its teacher (polish walk row 519)

Box **a**, a visible notice with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a student reads "This Test is on hold … Your teacher will tell you what to do next." The teacher's page had the reason only in small text, below the list of checks, under "Cannot be assigned securely yet". Beside the Test's name it could still say "Open to students".

**What changes:** on My Course Tests, an open Test on hold has a notice under its name: "No student can start this Test right now", then the server's own sentence about the hold. The label by its name reads "On hold — students cannot start". The box of checks says "Cannot be assigned while it is on hold" when the hold is the only problem. Any other problem is still listed under "Cannot be assigned securely yet".

**What does not:** which Tests are on hold, what a student reads, and what the page asks the server. It reads what the page already had.

**Not covered:** when a teacher has several Tests, only the first is open, and a closed one is not checked. Home and the Action Center say nothing about a hold. Both need more reads or a server change.

Held by the "Test on hold" part of `tests/browser/secureResults.mjs`.
