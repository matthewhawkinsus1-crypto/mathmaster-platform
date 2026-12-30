# On the launch line's tip (30 December 2026)

**`20c-WHAT-THE-COLORS-MEAN.patch`**, sha256 `f799722c7a25dc2ee7a18599cc9f32853ddd80baf84a1d6e0149f3eb2ff56d2c`. Cut on the bare tip `7e54fc738c6c4fc6cf15fce44d57395a3db03af1` (`claude/lane-after-release-set`, tree `6ccfa2fb7f2f`); plain `git am`; end tree `f096d4bca82230c516883cc9385872780f8a5416`.

It takes the place of row 30's 20 and 20b on this line: the "Practice" spelling there already holds everything else in them.

- **What a student sees:** on My Math Path, "What the colours mean" becomes "What the colors mean". The owner's yes: group 14, S6. No switch.
- **Checks edited, five lines, same strictness:** each looked for the old title and now looks for the new one: `pathTopicBrowser.mjs` 105, `forcedColorsStylesheet.test.mjs` 174 and 587, `pathTopicBrowserWiring.test.mjs` 143, `wheelRetentionMark.test.mjs` 52.
- **New test:** `studentWordsAmericanSpelling.test.mjs`, 20b's own, unchanged. It reads every sentence on the student's screens. The line's `studentWordsPractice.test.mjs` reads "practise" and "practising" everywhere; this one adds "colour" and "practised".
- **Red without it:** with the old title back, 5 of the 40 own tests fail; with "practise" planted, the new test fails.
- **Ledger** 0 from the tip. From main the tip itself is not 0 (4 with no box, 8 gone); this patch adds none.
- **First load** 0 / 0 / 0 bytes (sign-in, student Home, teacher Home).
- **Near tests** 4,107 of 4,107.
- **Whole unit suite on the end tree:** 27,732 run (platform 25,567, tools 2,165), 2 skipped, 1 failed: `deploymentVouches.test.mjs`, because two emulator logs of 26 December lay in this lane's own worktree. With the two logs deleted, that file passes, 13 of 13. The suite was not run a second time.
- **Browser job** `browser-accessibility-keyboard-and-names` (it runs `pathTopicBrowser.mjs`), sealed rig, proved, 07:53 UTC: 1 asked, 1 ran, 25 steps, 0 failed.
- **Student-polish audit, 30 December, 07:58 UTC: TAKE;** nothing of 20 and 20b is lost. The line keeps moving; the patch applies unchanged, ledger 0: on `6d31bab280fc`, tree `3117629b0bff` (the audit); on `ef61311633798149f5414dc0a6e8cdbf02545402`, tree `12dc70ddd542ba87a09d6e278460a42da7207fbb` (this lane, 08:00 UTC). No suite or browser job of this lane ran on either.
