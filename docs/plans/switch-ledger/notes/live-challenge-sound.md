# Live Challenge sound (lane `claude/lane-live-challenge-sound`)

The owner, 22 December 2026: "sound effects from all active devices seem to play
from the teachers computer creating noise … the sound effects only need to come
from the student computers." No decision number yet: the words above are the
approval the boxes rest on.

- **(d), the fix:** the teacher's screens are silent (`LIVE_CHALLENGE_HOST_SOUND`
  is off; the director makes no sound unless a caller asks for it) and show no
  audio controls.
- **(a), visible to students:** their own device plays the 3 · 2 · 1, GO and
  right/wrong for their own answers, with a Sound on/off button.

Held by `tests/platform/liveChallengeSoundScreens.test.mjs`.
