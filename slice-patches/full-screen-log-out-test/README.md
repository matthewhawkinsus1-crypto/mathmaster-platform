# The full-screen Log Out check waits for full screen to end

**Not needed: do not apply.** Release 2 already mends this check, in commit `1961d4520` of `claude/lane-after-release-set`, on the same lines. Kept here as the record of what was measured.

One patch, a test only, on `9c9f13f819e7e6a59a4f9a035f23c8c2bb7a4ef7`. It shares no file with the student first sign-in or set-up code patches, so it goes on with or without them.

| Patch | Tree on `9c9f13f81` | Tree on top of those four | sha256 |
|---|---|---|---|
| `0001-Test-the-full-screen-Log-Out-check-waits-for-full-sc.patch` | `49db2927b620ec676cf4c89a6f92c727a5f4b60f` | `aa29de9ff618163678c53005249eb249f53b9011` | `52dca3a6ce72a228fc1bd1627b17c834b4665f8c998d1d6645b3589e7f681f0d` |

The check is in `tests/browser/newStudentViewQuestion.mjs`: on a laptop in full screen, Log Out leaves nothing of the question behind. It read the page before the browser had ended full screen, and was red in 9 of 12 runs. The page itself is right: it was out of full screen within a tenth of a second in 8 of 8 runs.

The check now waits up to two seconds for full screen to end, then reads the page as before. What it asks is unchanged, and it also checks that the page was in full screen before Log Out.

- With the patch: green in 12 of 12 runs.
- With the page kept from leaving full screen: red, as it should be.
