# 19b: two checks of the new student view that read a moment too early

One patch, tests only. What a user sees change: nothing.

`19b-TWO-CHECKS-WAIT-FOR-FULL-SCREEN-TO-END.patch`, sha256 `ad8fb5812b7601da277add415754d2c6f6885d4e4dfcdac385d2f724aa4d7fd0`

| On | Gives |
|---|---|
| `5345eedd37a9` (after 19) | `32db2d6aa5052757ff83a55636aa7ae6b84e8839` |
| `952a2808bc54` (19 and main-7) | `00f1653228d0829978f6d373e796aecb40219669` |
| `d2be595a9ad9` (the joined list before the demo's two) | `0a644ab1ec7adfe6148f58952ee04950930b570f` |
| `7f01064137d2` (the joined list with the demo's two) | `c51c170b4713a2c711b5b79328f5e25332c22b19` |

It goes on right after 19, or last: it shares no file with any other patch of the list, nor with 20 to 22.

**Why.** A browser ends full screen a moment after it is asked to. Two checks read the page inside that moment.

1. `newStudentViewQuestion`, Log Out in full screen. The page left full screen 4 to 33 ms after the question was gone, 10 times of 10; the check read before that in 7. Now it waits for the question, full screen and the question's layout to be gone, ten seconds at most, and holds all three as before. These lines and their test are release 2's own (commit `1961d4520`), unchanged.
2. `newStudentViewSecureTest`, the count after every way out was tried. The browser's question about a typed address ends full screen, in both views, and that counts once in both. One view was read before it and the other after, either way round. Now it waits for full screen to have ended, 3 seconds at most, then until the saved count has stood still for a second, 5 at most; what is compared is unchanged. The notice "Your test is still open" at the teacher's pause differed for the same reason.

**The two views save the event alike** (from the act to the save, 24 runs each, least / median / most, with the test's stand-in server): a typed address 29 / 37 / 46 ms today and 30 / 40 / 45 new; leaving full screen 31 / 39 / 42 and 30 / 41 / 43; the window losing focus 0.5 at the median in both. One event in every run.

Use `chrome-headless-shell`, the build GitHub uses: the full Chromium refuses full screen in the first check, and does not leave it at the browser's question in the second, so both are green there whatever the page does.

**Each still fails when the page is wrong.** With "leave full screen" taken out of Log Out, the first is red. With the full-screen event taken out of the new view only, the second is red on all four screens (a course Test and a practice test, 1366 and 390), in two lines each.
