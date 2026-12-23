# Live Challenge on a shared device (lane `claude/lane-live-challenge-game-design`)

Every hunk is **(d), a fix**, with no switch. On `main` at `06dfdc163` nothing a round kept in the
browser named the student. The next student in the same browser and the same open round sent the
first one's unsent answer as their own, and the server took it. They also saw the first one's
result and unfinished work.

- The keys now name the student (`src/platform/liveChallenge/challengeDeviceKeys.js`).
- Signing out, or another account taking over, clears what the rounds kept.
- What `main` left under the old keys is never read again, and is removed.

One student alone sees no change, except this: an answer still unsent when they sign out is gone.

Held by `tests/platform/liveChallengeSharedDevice.test.mjs`, and in a browser against the real
server code by `tests/browser/liveChallengeSharedDeviceQa.mjs`.
