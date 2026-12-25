# Set D on the integrator's third set: Gate Rider, every switch off (Q543, row 44)

One series of 17 commits, one file each (`git am slice-patches/set-d-third/*.patch`). For the fourth set. It takes the place of `../set-d-second/`, whose first file does not apply here.

- **Base:** `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a`, the head of `claude/pr-third-set-25-december` (#1015), tree `8ef06aa10ad97731cba1737b935c9daf599a1c87`.
- **End tree on that base alone:** `72ed5dadd18adc9edce8fa9ba971e7f0fa76af94`.
- **ON THE FOURTH SET, where it is to land:** base tree `4c94f3fe4252ce338c3aac5a908c4a194c0b1060` (the assignments lane's 65 commits at `dd9a6da050`, on `1d0c8fcc1c88`). All 17 files apply there as they are. **End tree `4bdbfb0cdd364783199b3adcdc9053a971b3ed07`.** Ledger 0 from `1d0c8fcc1c88` over the 82 commits in one step, and 0 from the 65.
- **What moved against `../set-d-second/`:** nothing that is added or taken away. File by file, the added and removed lines are the same. The one clash was a row of a table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, where the third set added six rows at the same place: both sides stay.
- **Audit one took `../set-d-second/` as a whole** (22:21 UTC, 25 December). Its word on this folder is asked for.
- **Owner's yes:** O88, 25 December: in, switched off.

**The fourth set is final (assignments lane, 22:59 UTC, `487e4253f7`): tree `1b5c06bf98b3…`.** These 17 are its commits 66 to 82; their added and removed lines were compared, 17 of 17 the same.

## What ran on this base

| What | Result |
| --- | --- |
| Switch ledger, whole set in one step | 0 on `1d0c8fcc1c88`; on the fourth set as above |
| This tool's own tests, the blank-answer tests and `switchLedger.test.mjs`, on the end tree | 120 of 120 |
| The same tests, `pass3BrowserDriversInCi` and `caseReviewQuestionKinds`, on the fourth set's end tree | 241 of 241 |
| Near tests, 344 files, on a tree that differs from the fourth set's end tree in three CI files only | 4,721 of 4,722. The one red is the fourth set's own meeting of an approved wording (its commit 59) with a digest the third set pinned; it is mended in the final set |
| Built site, every switch off, against the base's | byte for byte the same, 825 files; first load +0, +0, +0 |
| First load with this switch on, for the day it is asked | +0, +346, +358 bytes (sign-in, student Home, teacher Home); the budget check passes both ways |
| Browser jobs | **not run on this base.** 7 of 7 passed on `28507a816231` with the same added and removed lines (`../set-d-second/README.md`); the fourth set's own run covers this one |
| Emulator tests | not run on this base; 9 of 9 on `28507a816231` |

**The case review's name for this tool** (`questionKind.js`, from set B) goes into the held switch-on patch, not here: with the switch off the built site must stay the base's byte for byte.

At release, the workflow step and the reasons for each commit are as in `../set-d-second/README.md`.

## sha256

```
10dd59806eb24ebdf74c2b57a3a22df68b7eae55f5a9c448a81e897f2e3c8d74  0001-Gate-Rider-1-the-switch-off-as-shipped.patch
b376f0bab4cd23f5c450ff1e8895cfe22ffb7795339121b73d14f7aa46ee3f82  0002-Gate-Rider-2-the-server-s-own-marking-held-for-the-t.patch
9509fcba43c38213d074f6ef45616e735e479e0cd90d2c9dbcbb5a9ebd4cfa7e  0003-Gate-Rider-3-the-tool-its-question-check-and-its-pla.patch
24a3a3206a79ee8e4404bd51c635b04a3c927cd34252d37e07c3280b57e31ccd  0004-Gate-Rider-4-its-browser-checks-run-in-CI.patch
bc1496bc4e70704e33ca0db453786441b216e4071c6053d2c9f9cf93311cabcb  0005-Gate-Rider-6-the-ride-stays-in-view.patch
7c5c42167af700e854f4aab317c6521a63719579bcbfe16926388464f48c8f65  0006-Gate-Rider-7-your-own-track.patch
bb50d3d9d26f25f05d59e61f51432bb2e6edbd61d1a77c4d3e6622bdb1ccc200  0007-Gate-Rider-8-the-method-line-by-line.patch
bcdd0a8d4abadb49efc01e44b4515dda1e8dd7e96749f5531f0292ed42da81c7  0008-Gate-Rider-9A-right-in-the-real-app.patch
7a0b80d1cdf1670dd0b093e0a4e751197a4b87fb1d6f7857dac94edffc2be26b  0009-Gate-Rider-9B-the-ride.patch
c8f34f8915a3de3ea7001cd8f3c6c1217d455ab79f0988203677e7cd894c09f9  0010-Gate-Rider-9C-room-on-every-screen.patch
0634569592db8cc040fa479eba84c9c92334882f0b7ab928572b04fffa372825  0011-Gate-Rider-9D-the-note-on-the-method.patch
53b50189a6097f38c365d7b2634488cd2c2cff86f205312b0dd1ddc961829072  0012-Gate-Rider-9E-Check-my-work-where-a-press-costs-no-t.patch
3f102f9822774d46a2271be8583a38baf3361c11432281e1ba2fe61df46ad715  0013-Gate-Rider-9F-Start-over-keeps-the-keyboard-s-place.patch
4fb19a4e4387ccb8d9698a31560631de6d15c1f563a6d4aa851c4f6b28301130  0014-Gate-Rider-9G-the-scroll-check-no-longer-depends-on-.patch
0494365df738dd8661e740c8c48fc319975a07064df4943b250c6f7979565db4  0015-Gate-Rider-5-a-lesson-with-no-exit-ticket-never-time.patch
249cbebf34426878fe637037fac6528b63395b47a136e9a29c6ba9f1f7b297ba  0016-Gate-Rider-10-with-nothing-moved-Submit-is-closed-an.patch
67e322df487f534d357ec4c832545f7c605e2f61694c8837895accc4a4e683e5  0017-Gate-Rider-its-switch-ledger-records-joined-for-one-.patch
```
