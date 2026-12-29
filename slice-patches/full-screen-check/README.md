# The Log Out checks from full screen hold that the page is in full screen

One patch, a test only, for after release two. It is cut on release two's end `c7d76ab21` and does not apply without CI set patch 17.

| Patch | Tree on `c7d76ab21` | sha256 |
|---|---|---|
| `0001-Test-the-full-screen-Log-Out-checks-hold-that-the-pa.patch` | `605fa68970c3f14f5e4e8f739dd9eab3cc2d02b7` | `d90bb4096148fc0c860da06a0781357b87bfb2b120c05fb7d9a0df7188b395f7` |

**What was wrong.** In full Chromium run headless, the browser refused full screen, so the checks "on a laptop in full screen" passed on a page that was never in it. Found by audit six. In the headless shell they worked.

**What changes**, in `tests/browser/newStudentViewQuestion.mjs`:

- The full screen button is reached with Shift+Tab, and the page must then be in full screen.
- With work not sent, full screen comes before the answer is typed. After it, Chromium still refused, with Shift+Tab too.
- With work not sent, the page must still be in full screen while Log Out asks first.

`tests/platform/logOutCheckWaitsForFullScreen.test.mjs` pinned the old way into full screen and was red on the first cut (audit six). In this second cut it pins the new way in, that the page is checked to be in full screen, and that it still is while Log Out asks. The browser test is the same in both cuts.

**Checked in both browsers** (full Chromium and the headless shell):

- The Log Out checks: green in 4 of 4 runs in each, 21 of 21 checks.
- The whole `--part=frame`: 153 of 153 in each, once.
- With the page kept from leaving full screen: red in both. With full screen refused: red in both.
