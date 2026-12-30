# A teacher's make-up on a part never done, after a Recovery only

**A failing test only, on purpose. There is no mend here: it waits for the owner's answer to Q725. Do not add it to a release without its mend.**

What a student sees: two students both leave the Classwork of a closed lesson undone, and both finish the make-up the teacher put on it, which raises up to 70. The one who did nothing else on the lesson gets 70 in TEAMS. The one who had done the Warm-Up Recovery gets nothing: the Classwork stays blank.

To run it, from the repository root:

```
cp slice-patches/teams-makeup-after-recovery-only/teamsMakeupAfterRecoveryOnly.test.mjs.red tests/platform/teamsMakeupAfterRecoveryOnly.test.mjs
node --test tests/platform/teamsMakeupAfterRecoveryOnly.test.mjs
```

| Commit | Result |
|---|---|
| `7205e19b4` (the release of 27 December) | green |
| the commit before `b1f0f3d2e` | green |
| `b1f0f3d2e` "Classroom sends no automatic zero after a Recovery only", part of #1024 | red |
| `e621c17f0` (the release of 28 December, with #1024) | red |
| `4be36a3b6`, and the same with the TEAMS card mend on it | red |

Why: that commit gave such a part its own reason in the published copy, "Only a Recovery is on record: left blank, no zero sent". The make-up rules (`functions/shared/teamsMakeupRules.mjs`) raise a part with nothing turned in only when the reason is the older one, "No finalized canonical grade".

If the answer is yes, `../teams-card-part-never-done/` changes with it: the card then offers that make-up as a raise, and its test that it does not is turned round.
