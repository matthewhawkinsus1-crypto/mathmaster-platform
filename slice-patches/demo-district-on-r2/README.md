# The demo's screens, on R2's final commit

Seven patches, applied in number order with `git apply --index` on `4e2e566c76c4888c1f1ff2a2b5dc40e14f474a95` (tree `f599d35b223c`). The tree is `701c998225a1580885a5fb12f4b2c0e4940b1489` after 06, and `fb8d1ba5df236d01f7ea59664fdd86bb29f73ca0` after 07.

01 to 06 are patches 6 to 11 of `slice-patches/demo-district/`, whose code did not change: only the ledger records around them moved. Patches 3, 4 and 5 are in the after-release set, so they are not repeated here.

| File | Was patch | sha256 |
|---|---|---|
| `01-the-demos-own-screens.patch` | 6 | `177417b202d8a32e53a6fe5430f8230228881229784fe9afc2c431bd18653c45` |
| `02-no-word-of-a-tool-the-demo-lacks.patch` | 7 | `d7ef9fa8afafe09c3728faba247cd3782810293dd8a16d34a6963cc45754795f` |
| `03-no-word-of-them-on-a-teachers-screen.patch` | 8 | `3579be1518d806fa3828b50367a2ccb54439d10a527a53821e21b828e7733a7b` |
| `04-the-last-three-sentences.patch` | 9 | `d6db132b3ee0694ad113f9f03505ec21d3d9af65ad8fb65109525bbf749eca2a` |
| `05-a-limit-on-the-students-wait.patch` | 10 | `fb6319ff4061ec22a2f5fc5a82c097776d954714f8b447c9d53ed846b7b10e81` |
| `06-the-second-student-keeps-the-page.patch` | 11 | `6b1c27f14eadac53e9274eb4f28678e94b5401fabcc84f247e565208e4ea5faa` |
| `07-a-mistyped-id-does-not-hold-up-the-emptying.patch` | new, 27 December | `5ae0cee07e7550cb8524717d493b714c08e1a315b730c11f469fe5ccbb89edac` |

**With the after-release set** (`claude/lane-after-release-set`, `30a30e5c8`) merged on top, one file clashes, and it clashes with R2 alone too: `tests/platform/teachingSettingsStore.test.mjs`. Take R2's side, with the callables listed as `['teachingSettings', 'writeLessonRules']`. The tree is then `03773a7f516a0c7648ef3232283994938e64d641`.

**07 touches the operator's scripts only,** never a user's path, and needs none of 01 to 06. It must be in the checkout the operator uses before the first visitors; the demo's record does not wait for it.

**07 alone on the after-release set `54ecf00dc`:** `07-alone-on-the-after-release-set.patch` is the same change with its positions moved, for plain `git apply --index`. Tree afterwards `88be67952b38afe11f4affd320de825a8b5b5b5d`, sha256 `4d7583e2f5bcf34b97485bfc9dd73f7d9b2e1d1cb6d8821187df348428ca06fa`. Use it or 07, never both.

**With the newer after-release set (`54ecf00dc`)** the seven apply with `git apply --3way`. One file clashes: the ledger record `docs/plans/switch-ledger/src/auth/AuthProvider.jsx.json`, at 05 and again at 06, because that set now also changes the sign-in (a late answer is dropped). The code of the two fits together as git joins it. Keep both sides' rows, then run `node scripts/switch-ledger.mjs --write-pending --prune` and give the sign-in hunk box b again.
