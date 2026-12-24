# For pull request #954: two checks that look for words on the wrong step

`HONORS-CHECKS-ON-A-PHONE.patch`, sha256 `b6160d809124b92c66773a6d31e70c848260f06d17412694e03e7a655f46af7e`. Two test files, no program line. **On #954** since 24 December, head `19680aa779e2`, tree `cf9e11401097`; audit ten took it.

Row 485 in #954 keeps "Ready to create" for the last step on a phone. `honorsCcmrJourneys` and `dol2ReviewHonorsJourneys` still looked for it on the Classes step, so GitHub's `honors-ccmr` job fails at the phone size. `dol2ReviewHonorsJourneys` passes on the commit before row 485 and fails on it.

On a phone both checks now go to the last step, read the bar and come back. After an error they also read it there to see that Create waits.

Both pass at all three sizes on the queue's end tree, `312020a39693`. The patch applies to #954's head `d7198e8d83ab` and #960's `919f2fc9c4a0`; the checks were not run on those two.
