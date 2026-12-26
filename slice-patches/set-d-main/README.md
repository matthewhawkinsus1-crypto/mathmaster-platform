# Set D on main `f92c3c2183ee`: Gate Rider, every switch off (Q543)

17 commits, one file each (`git am slice-patches/set-d-main/*.patch`). For the fourth set, which was not merged on 26 December: #1016 is other work.

- **Base:** main `f92c3c2183ee`, tree `ad62c9cc72ec`. **End tree:** `a31365334acd3910d0bdd362741787d1124c2e1d`. Ledger 0 in one step.
- **Against `../set-d-third/`:** no added or removed line differs in any file. 14 of the 17 files are the same bytes. Commits 1, 3 and 4 have new positions; only commit 4 failed to apply as it was, in the list in `scripts/lib/ciAreas.mjs`. Nothing was chosen by hand.
- **What each commit is, the owner's yes and what a release needs:** `../set-d-second/README.md` and `../set-d-third/README.md`.

**What ran on this base:** 6,645 of 6,645 near tests in 550 files; the built site with the switch off is main's byte for byte, 825 files. Browser and emulator tests were not run here.

**It is in the fourth set again:** `slice-patches/fourth-set-on-main/` on the assignments lane's branch at `cb83a9a5b6`, commits 66 to 82, end tree `25d7b23ae8eb`. Its one run covers this tool's browser jobs. Nothing in this folder needs taking by itself.

```
f7c60303cdb7ba37a8a8e7e54aa11d7fc4f8233073603953dbad6957d182367c  0001-Gate-Rider-1-the-switch-off-as-shipped.patch
b376f0bab4cd23f5c450ff1e8895cfe22ffb7795339121b73d14f7aa46ee3f82  0002-Gate-Rider-2-the-server-s-own-marking-held-for-the-t.patch
4398963dec12b72bc6691e0d9213369c3e2641fc76588263d253f84e42db2358  0003-Gate-Rider-3-the-tool-its-question-check-and-its-pla.patch
3b1034847676123bb4faa6e663b47857e2fa8c52455ed83726134c086fc654af  0004-Gate-Rider-4-its-browser-checks-run-in-CI.patch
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
