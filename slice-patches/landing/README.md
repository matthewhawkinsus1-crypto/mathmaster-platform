# The landing set, in pull-request-sized groups

Cut on `main` `e9327740ce0d`, on which `SV-0` and `TV-1` have landed (#924). Plain `git apply --index`, in this order. Files are in this folder.

- **Outside the ledger's records every patch is, line for line, the one its audit took** (compared by script, all 31). "As read" means the very file.
- **"Records cut again":** only `docs/plans/switch-ledger/src/` differs. Each group's records are cut against the group before it, because the ledger
  compares a pull request with the `main` it goes on: once a group has landed, a change beside its lines is a different hunk. Every hunk is in box (b).
  A hunk that got a new record says "Changed by <patch>, inside what is boxed as: <the words as read>".
- After every group, with the switch off, the build is `main`'s byte for byte (784 files), lint 0. The ledger exits 0 after every patch, against the group before.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **On the end tree:** full platform suite 22,315 pass, 0 fail, 2 skipped, exit 0; this lane's 480 browser checks pass. **Audit eleven confirmed the cut** (its page, sixteenth round).
- **If `FL-1` (screens lane, not in this set) lands first,** every line outside the ledger's records still applies; the records are cut again by this lane's script.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 1 | Room in two lists; Assignments list and the assignment page | 6 | 32 files, 2192 added, 28 removed | `6553490a188d0779a6aeeb871dad8ed5f8081d3a` |
| 2 | Home | 3 | 20 files, 919 added, 22 removed | `2fe58a507553bbcf998efffa61fec3f1327ba157` |
| 3 | The question frame | 2 | 36 files, 2112 added, 11 removed | `dbebb66635c80b1d081807bdf8827c675f151c3f` |
| 4 | The frame (1c) and one full screen | 5 | 35 files, 2000 added, 146 removed | `6fd2920c33fb19afb28a5da0145078acc945630c` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `db16329cd9cea3950e3583301bdb37f1820c10f5` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `3191fa5703b07935a29bbf95f0dccc8fb0112084` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1425 added, 32 removed | `8522cc045be1b0a92cb01bc625d8472ea243d2c0` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `bab6823b0d1612e5468031b941939984e2fbbe21` |

## Group 1: Room in two lists; Assignments list and the assignment page

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `11-SV-M-make-room.patch` | `c7b807baf1d7a75002de0f369f1bc0eea80b59ce9aabe9f3057d8526ac412532` | as read | `229970a9c0e1` |
| `12-T-1-secure-navigation-check.patch` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | as read | `12e22db03db8` |
| `13-SV-3-1-screens.patch` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | as read | `2925fe221ce6` |
| `14-SV-3-2-mount-after-TV-1.patch` | `a69c217056c366d3826dec9bbaa1c607be802b8362dfd2ff68246b48f5daba46` | records cut again; as read: `444b57ede525` | `0251dd56c2bb` |
| `15-SV-3-3-hide-guard.patch` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | as read | `0f511ea6a940` |
| `16-SV-3-4-audit.patch` | `3780581b15c479eca7e1ddc7e8e144a2311a1c51c6c681066adfd37020e219ef` | as read | `6553490a188d` |

## Group 2: Home

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `8a47d47239e9` |
| `22-SV-4-2-mount-after-TV-1.patch` | `3295b295b215f90d0aa3a83e97d0bd8d534623a0f2f3902be4fa2acf164213f5` | records cut again; as read: `075df44363b0` | `1c7414016d00` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `2fe58a507553` |

## Group 3: The question frame

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `31-05-A-on-SV-4.patch` | `44420841e744a8694d8fd838db2a35756126f36ca0ddcdd94e8d4ffa63b311c5` | as read | `23e319c8b879` |
| `32-05-C-on-SV-4.patch` | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | as read | `dbebb66635c8` |

## Group 4: The frame (1c) and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `41-SV-1c-on-05-C.patch` | `bf7305750fc306c62f704c78e794ae4b9be39073f8a46d1c1a6f985baf89b987` | records cut again; as read: `0213e3480fe8` | `f8fbce52b501` |
| `42-05-D-one-full-screen.patch` | `5018bad4f134bd17357c5318f3d10dc01da8532d711284c0dd9f65b1aca794c6` | records cut again; as read: `66bbe350fa56` | `6a1a267576c8` |
| `43-05-E-short-window.patch` | `d2dbc0d879fdc623c3378c905505fbcf611ff2cef8446d9a2ed8b11f2444aacc` | records cut again; as read: `880a2bc75603` | `eeeb9087c39d` |
| `44-05-F-follow-ups.patch` | `109d7fbabe345598c7a18296288a8f2c21ab227a3d381ed2471c8ea8b1f21e26` | records cut again; as read: `13363c8f0505` | `9641cce9d72f` |
| `45-05-H-three-owed-checks.patch` | `3d506d39e4f1a292f74435b963caf215e8e679ca384a536093b045d05e3b9469` | records cut again; as read: `9c54ef192b22` | `6fd2920c33fb` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `1ef9bca86dde` |
| `52-SV-2b-grades.patch` | `6b09e65f9c6f9948cf1739b94bbd90ce422a7930cd964bd385aa5713003c63fa` | records cut again; as read: `30e81351cde7` | `e8b7ca0551a1` |
| `53-SV-2b-join-hide.patch` | `3095b1eddce816aa84d155a31addab0e82d4e0aa5e10f5a3c520f85595e80e96` | records cut again; as read: `96080992f76f` | `db16329cd9ce` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `e3d8045fef3662e3d03a2a13fd8306872c165ce0e4a8172bf6ef558336d14f2c` | records cut again; as read: `6278b01a8856` | `b2490493773d` |
| `62-SV-2d-hand-over-the-way-out.patch` | `94e008a954151aae21a49e93d7caeb9b2cabbe31ab24513b6d68f905f9ba2ca4` | records cut again; as read: `57c25ea6fe0c` | `cb58c25a0a32` |
| `63-SV-2f-under-a-live-round.patch` | `e354006c4f724046192c03600872b46c6da59a7b4874cb08ee0a7e003a956347` | records cut again; as read: `cada5dadb33e` | `2e6dbf54b9ec` |
| `64-T-2-frame-tests.patch` | `63d5acd22d38869b6a684f9cf996911bc8d7c00e92df81816d26769689a409c4` | records cut again; as read: `3f7b3f71cfcf` | `858547ec621c` |
| `65-T-3-grades-tests.patch` | `b3ba3446b4404913c9584fe14a2822dc6aaea2e54472944ced30eced4fd8ae37` | records cut again; as read: `86133f85b36a` | `479ecbf429e7` |
| `66-SV-2g-full-screen-refused.patch` | `e0ce9aa841dcb425d7c00ea2b527057d680914123446c5e8cf9340ca3a421c26` | records cut again; as read: `46c7829e636c` | `3191fa5703b0` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `f0281ac1d88d` |
| `72-SV-6-2-mount.patch` | `7f1aab8b0f05f1c614b227dfdad7d05ecfc42bd26629e575da35b286fa4a107d` | records cut again; as read: `85b03843a54b` | `8522cc045be1` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `416f372a452acfced425da92657883195579cbda05e845fa5e4bb40624cf886a` | records cut again; as read: `ccafdc25c2e3` | `dacb1cc27a94` |
| `82-SV-6-3-first-load-check.patch` | `5cc188b1d4f3da070a1b13b848a4c32afcf20d08e8f04609a9f803572407310c` | records cut again; as read: `43f63a1d5932` | `a966ddb099a0` |
| `83-SV-6-4-live-challenge.patch` | `79c29f4ee6493a0ed998315c5f180d2c67dd156b108ca2cda533b9ca909569c6` | records cut again; as read: `92277c8d04e1` | `1fe42fa9b0a7` |
| `84-SV-6-5-live-challenge-mount.patch` | `f96da626f6262137befb5c13c93bf6dac163b529e9d37f6f6a27e056743e14aa` | records cut again; as read: `f7cf36d7711c` | `bab6823b0d16` |
