# After a game, the line that names the rewards can be read (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** when a Live Challenge ended, the student's "Rewards earned" card said "This game's rewards: Class Points for finishing, accuracy and comebacks." in near-white on white. The contrast was 1.12 to 1, so nobody could read it. The card is white but took its words' color from the dark game page.

**What changes:** the line is dark gray, 10.47 to 1. The same card in a Warm-Up game and in My Rewards sets its own color too, and looks as it did.

**What does not:** the words, the rewards, and who gets them.

Held by the `lobbyInvite` journey of `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, which now finishes the game.
