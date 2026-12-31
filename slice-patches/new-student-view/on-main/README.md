# The new student view on main, for the release of Monday 4 January 2027

Cut on **main `39c9edb0c258`**, tree `64c2a6711931`, 31 December 2026. Plain `git apply --index`, in this order. 01 to 12b change nothing while the switch is off. The owner's yes: **Q923** (01 to 12b), **Q924** (bytes), **Q925** (13), **Q926** (14, only if no blocker is found), **Q756** (11).

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `01-GROUP-5-GRADES.patch` | `2a8aaac5d290a28177f250e2cadec04ca36386c1194cebc00d29a74420eacc1a` | `e048258007d676379a6e6b2d26cc57998dd4eee2` |
| `02-GROUP-6-WAY-OUT-AND-LIVE.patch` | `901d5bc4e76651662bc3b1465d74459f979fc57af3a089d50a06f331e61f0573` | `82c37ecf7fa36d1fd005d7572c03d90c464988dd` |
| `03-GROUP-7-PLACES.patch` | `038744b25526fc4be7935d09cdfb181b8cc35bbd8b76229d16130cd8baddedd4` | `565c5d1764e722ec43d8315ac7cb2b517fa68dfd` |
| `04-GROUP-8-HOME-ON-DEMAND.patch` | `00a6468d1694b1c8739c318023058cd5275f64155ab06555fc2a694d2a402f6e` | `d9b654e38e9589aa98f84309a1ec6fc556e3e5f3` |
| `05-GROUP-9-NEW-HOME.patch` | `ef57916eb575d78df056432318734051fe5a06afcdf49abe151b9921759de865` | `1f05f1b5665e74f3d2b390de06a14cf0999f1a5d` |
| `06-GROUP-9-LATE-ANSWERS-ON-HOME-OWNER.patch` | `9b239e65cf1238d8dbd824cb22ba0630101ae0cf195c0c3c35df72350c1bd173` | `24af4b0b4f6628ceefabfc8a699a12749997ffac` |
| `07-WALK-FIXES.patch` | `b02c4e9bbffcd7957e15a77aa24cdc2eafbc069c12eda0f9955522f2085f33a8` | `de164f98e36bde0f0ab86dfff15c73e3c6523e97` |
| `08-SAVED-WORDS-WHEN-CLOSED.patch` | `ee952b9285a88db321644598452b8d00637bf782881a22235e76384129eea44d` | `3d673a0aa7304df2711df9c49a75ba4835a03c01` |
| `09-CALCULATOR-PLACE-LATER.patch` | `ecf80a910b8be1a4e42f72102ca7c8f0adefeda8839fba7130b785732b8307d3` | `7a80970e63dde6720fc4916079ec9f1beb601d49` |
| `10-CALCULATOR-BEFORE-THE-FRAME.patch` | `e7831c6f0b5cc45713b4baa8ffd9727a24014f3a0e88c9d0cd164958178c27c2` | `56ba34c1785dd9df685278723eae5135e93f909d` |
| `11-CI-PLACES-STEP-MOVES-AND-HIDE-CORNER.patch` | `2bbcefc2fb8284c944f98e53bf6c5c91318ad0f9d4e0b0f3c00d037c9c80e127` | `739c6910028dff3cd055960e7ddccf9c6f60e499` |
| `12-RECORDS-FOR-ALL-ELEVEN.patch` | `b7d514f0e63a14257fca4de106f18eed6452e6fc407dc90792a788537c90e9b7` | `937f314405d7c153b5cf6f854171f98031cc1c3c` |
| `12b-LONG-SAVE-LINE-SCROLLS-AWAY.patch` | `513d91dcd3bde7d31470b2d261eb7db99d96b9c0c99bd9d57f6c40f5851f517f` | `4460d7409f0b11acad12031abd9803c681caa0b7` |
| `13-SWITCH-ON.patch` | `f47a9b23b152a80379aa4c29d424801d063390dfeb288fbf820708f18ed830c5` | `a41d00ea7ab7b82be61792fbcd83bf81449be17e` |
| `14-FOR-EVERY-STUDENT.patch` | `ca68eb932885ced5a0910f6cf8e2e4d67804031600a303b48c8889334f2dd419` | `d324dfcf702347b749b17c82cb8b18fcf037bcf8` |

- **01 to 10** are 34 to 44 of the launch list (audit six: TAKE). No line of the app's code was changed to fit main. Joined by hand: `student-runtime-browser-gates.yml` and `ciAreas.mjs`, without the lines of a patch that is not on main (`maintenanceNotice`). **11** is 53b. **12** is ledger records only.
- **12b** (31 December, found by the journeys in the new view): on a phone the top bar is pinned, and a save problem is a line of its own in it. At 200% text on a 320 by 568 phone the line "Some work needs attention: … is not backed up …" made the bar 531 pixels tall, and no button on Home could be pressed. Today's view does not do this. Now a phone's top bar over half the window's height scrolls away with the page; at ordinary text it stays pinned. Pictures: `pictures/12b-before-320x568.png`, `pictures/12b-after-320x568.png`.
- **13** turns the switch on. By itself it reaches only a device opened with `?studentView=new`.
- **14** makes the new view where every student starts. It goes last.
- **Switch ledger:** 0 from main after 12, after 13 and after 14.
- **An old browser keeps today's view (in 13, asked by audit six).** The frame's laptop layout needs the CSS rule `:has()` (Chrome 105, Safari 15.4, Firefox 121 and later); without it the list of places would cover the answer box. The page asks the browser for that feature, not for its version. Such a student has today's view whatever the address or the device says, nothing is saved, and no line is shown.
- **14, tests:** two browser checks opened today's view with a plain address, which is the new view after 14; they now ask with `?classic=1`.
- **With the keypad set** (`main-1`, `1b`, `1c`, `2`, `2b`, `2c`, `2d`, `3-after-2` and `4`, Q931, of `claude/lane-tool-sample-never-graded`) under them, tree `9bcf456a8698`, all 14 apply unchanged: tree `c6a9d2c05100`, ledger 0. The final runs are on this tree.
- **With the switch-on set** (`claude/lane-support-records`, 0001 to 0011) the join has no clash. The records lane ran it on the first cut of 14: ledger clean, 661 of 661 tests in the files either lane changed.
- **No server file changes.** Website only.

## For every student (14): what happens

- **A student in the middle of a question at the release.** An open page keeps today's view until it loads again. Then the same question opens in the new view with the typed work in it. Tried in the test app: a half-typed answer in today's view, then the same address in the new view, on a laptop and a phone.
- **A shared Chromebook that clears at sign-out.** The new view each time, with nothing to remember. The typed answer came back from the server copy, as it does in today's view. `?classic=1` is forgotten there.
- **`?classic=1`** still works for one student on one device, and stays on later loads. The student is not offered the new view again; `?studentView=new` gives it back. There is no button for either.
- **A teacher's preview of a student** is today's view. **Families** have no screen of their own that this touches.
- **If the frame's file is slow or does not come.** Sign-in waits for it up to 4 seconds and Home up to 4 more ("Opening…", measured 4.3 seconds), so at worst about 8 seconds. Then the student has today's screens and can work.
  - If the file never comes, today's screens stay for that visit.
  - If it comes late, the frame is drawn around the page the student is on. The screen inside is not redrawn. Tried while typing an answer: the field kept its focus and every digit, and moved by 26 to 39 pixels.
  - An answer submitted on the fallback is taken and counted (2 of 3 tries left). The next load gives the new view, with the answer there. Tried in the test app, laptop and phone size, with the file late and with it refused.

## Checks

Running. The results are written here when they are read.

## Teacher: the classic choice is saved (57x)

`teacher-classic-choice/57x-CLASSIC-CHOICE-IS-SAVED.patch`, sha256 `d0cf356f1db7b0af75c79f509a5518f6c566dea7730d89c6d4b88a86b5bb2bcf`, on main alone: tree `609df160b25f`, ledger 0, 139 of 139 teacher view tests. The teacher view lane's `3c05e50c219d`: code and tests are the same lines; its note goes at the end of the file as main has it, and the record names the yes (Q770, Q927). Nobody sees a change. It stands apart from the student view and applies after it too.
