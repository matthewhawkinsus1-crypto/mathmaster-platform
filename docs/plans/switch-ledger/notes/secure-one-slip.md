# One slip in a secure Test is one warning (polish walk row 567)

Visible to today's students, on no switch. The owner's yes to Q403 (told by the integrator, 24 December 2026): events within 750 ms are one slip.

Seen with real keys in Chromium on main 60a4f37aa, made-up school: Ctrl+T once gives "window lost focus", "full screen ended"
and "tab hidden" within 30 ms. The server counts each event, so the Test paused at the first slip, though the start screen
says "each time you leave it" and three times in all.

`examIntegrityLogger.js` now sends one event for one slip: a leaving event within 750 ms of a counted one, or of the return
from it, is the same slip. The server, the limit of three and the words are unchanged. The 750 ms is the old code's own number:
it already joined a hidden tab to a lost focus, but only in that order.

What it lets through that was counted before: a student who comes back and leaves again within 750 ms is counted once.
The record of a new tab now holds the first event only, usually `window_blur`. Nothing in the app reads the kind.

## The follow-up: resumed while the student is away

When a teacher resumes a paused Test while the student is in another window, the logger starts again with the student away and did
not know it, so the flicker of focus on the way back counted, and at the limit paused the Test again. It now reads, as it starts,
whether the student is away. The 750 ms rule is the same. It changes what a student sees; the owner's yes is Q447.
