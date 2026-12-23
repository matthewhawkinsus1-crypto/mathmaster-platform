# One browser, two students: delivery note

A fault on main. In a Live Challenge, what one student left in the browser was sent, scored and shown as the next student's. This fixes it. **No switch.** It stands alone: base main, not the LC-19 patches.

- **Base:** main `06dfdc16382a`.
- **Patch:** `slice-patches/LC-SHARED-DEVICE.patch` (`git format-patch --base`, 3 commits: the fix, its ledger records, records main had already taken).
- **Head commit:** `28c3b787a8aa7ae9d751aacdf9d45469b997cb44`; **tree:** `ae2f4d02481d2d08f3dc8d116fdace5f58c6280b` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `324706421b5dc9ee6f7b794a048996a6d8deef224e9dc6837ff6fecd4155b35a`.

## The fault, as driven on main

Two made-up students, Ana and Ben, one browser profile, the same open round, the real student screen and the real server code on a local database. Ana's connection drops and she leaves. Ben opens the game. **He presses nothing.**

| What Ana left | What happened on main |
| --- | --- |
| A locked answer that never arrived | Sent as Ben's; the server took it. Ben could not answer. Ana's own answer was lost |
| Unsent answers in a rush (a systems rush was driven) | Sent as Ben's; the server took and marked them. Ana's were lost |
| Unsent answers in Graph the Line | The same |
| A step in the algebra tool, not sent | On Ben's screen; the buzzer sent it as Ben's |
| Her result (she had answered) | Ben saw it, and could not answer |

It needs the same browser profile and the same round, still open. By reading, signing out did not help: nothing cleared these keys. Whether it has happened to a real student is not known. Nobody has looked.

## Reproduce it

One command plays all five, about three minutes. It starts its own emulator, server bridge and page.

1. On main `06dfdc16382a`, `git am slice-patches/LC-SHARED-DEVICE.patch`, with `npm ci` in the root and in `functions/`.
2. **With the fix:** `node tests/browser/liveChallengeSharedDeviceQa.mjs`. All 20 checks pass here.
3. **Main's code:** `git checkout 06dfdc16382a -- src`, then the same command. 14 of 20 fail here. The six that pass are the setup, the network check and Ana's own result.
4. `git checkout HEAD -- src` puts the fix back.

`SHARED_DEVICE_ONLY=locked` plays only the first row. The driver starts on the emulator's port, so run nothing else on it. The browser refuses every address but this machine and counts what it asked for: 12,430 requests, none elsewhere. The Firebase emulator's own command line, not the page, tried one outside address (`firebase-public.firebaseio.com`). It was refused.

## The fix

- Every key a round keeps now names the student: `src/platform/liveChallenge/challengeDeviceKeys.js`. That is the answer, the result, both queues, unfinished work, and the tab's notes on rounds seen.
- Tidying up skips another student's keys, so Ana's unsent answer waits for Ana and is sent as hers.
- Signing out, or another account taking over, clears all of it, in the three places that already clear the TEAMS record.
- What main left under the old keys is never read or sent.
- The recap's own answers were already kept per student. They stay after sign-out, as before.

## What a person sees

- **A student alone:** nothing new. A refresh or a dropped connection still keeps and sends their work.
- **The next student on that browser:** a clean round of their own.
- **One loss, on purpose:** an answer still unsent when its student signs out is gone.
- **At the moment of release:** a page reloaded onto the new build in the middle of a round forgets what that round had kept under the old key. An unsent answer from that moment is lost. Release with no game running.

## What ran

- **Browser:** as above, both ways.
- **Tests that name these files:** 3,033 ran. Two failed on the order of two lines in a screen. I put the lines back in the order they expect, and both files are in the full suite.
- **Planted faults:** 19, all red, after a clean green run.
- **Lint:** exit 0. **Switch ledger:** exit 0; all hunks in box (d), a fix.
- **Size:** all JavaScript +945 bytes, +296 compressed. The sign-in code is +360, +147 of that.
- **With the five LC-19 patches:** the code merges with no clash. The clashes are three ledger files and the known line in `vite.config.js`.
- **Three older tests changed:** the pins that named the old keys, in `liveChallengeRepeatedMatch`, `liveChallengeLaunchCertificationMirror` and `liveChallengeStudentScreen`. None is looser.

## Still running when this was sent

- **The full platform suite.** One failure so far: `deploymentVouches`, because my browser runs had left the emulator's log in the tree. With the log deleted that file passes, 13 of 13. The count will be added here.
- The repository's whole-game drivers (standard, rush, line, teaching).

## Not driven

- A real sign-out and sign-in between the two students. The clearing is held by a unit test only.
- A Chromebook, or a deploy.
