# Live Challenge sound (lane `claude/lane-live-challenge-sound`)

The owner, 22 December 2026: "sound effects from all active devices seem to play
from the teachers computer creating noise … the sound effects only need to come
from the student computers." The integrator passed on the owner's confirmation of the announcer line (Q157 to Q160). No decision number yet: the words above are the
approval the boxes rest on.

- **(d), the fix:** the teacher's screens play no sound effect and no announcer line but "new
  leader" (once a round) and "challenge complete" (`LIVE_CHALLENGE_HOST_EFFECTS` off; the owner's
  ruling on Q157), one host tab plays, and an open Pace Race round no longer counts as ended.
- **(a), visible to students:** their own device plays the 3 · 2 · 1, GO and
  right/wrong for their own answers, with a Sound on/off button.

Held by `tests/platform/liveChallengeSoundScreens.test.mjs`.
