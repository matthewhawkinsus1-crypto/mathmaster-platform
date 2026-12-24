# The eight patches on main after #928

Base: tree `445bad634391` (main `df50a21a8` with #928). Patches 2, 3, 4, 5, 7 and 8 apply as they are, byte for byte. **Patches 1 and 6 do not; use the two files here instead.**

- Patch 1: only its ledger record clashes (`TeacherWorkspace.jsx.json`: new rows side by side). Both sides' rows kept. No code differs.
- Patch 6: the same record, and one line of names in `TeacherWorkspace.jsx`. #928 now hands the screens `openTeacherTab`; patch 6 adds `teacherClassControls`. Both kept.

| Patch | Tree after it | File | sha256 (first 16) |
|---|---|---|---|
| 1 | `802f0e400cc30be75724e0bf3527242cc3312d77` | here | `94a41b7595ec4bfe` |
| 2 | `adfbdccc31d7513fc3ebcd35a48581da80ca9014` | as before | `f8af1c321362255e` |
| 3 | `f41a967336a390607379fecbdab24460691026d6` | as before | `0795ffef6212b368` |
| 4 | `9358f910ceef1effbc9f29dd63f3907464944dba` | as before | `886e4e3514a9992e` |
| 5 | `2c278f91975a3ae064bd4c58e0424e0b274126f0` | as before | `6e2cde34146469ce` |
| 6 | `77a0f9b11e0354c8390631b83bd5fd4dd1b74e52` | here | `434eb8dd31500c4c` |
| 7 | `cd283ed5b487f61ca6293a7e19d651c788a253b5` | as before | `3901c89890b974f8` |
| 8 | `bb585a15f9346dd6a1f75e3f2c1f7091357ad9b8` | as before | `46872d00234e279e` |

The joining-date step 1 (`578d641c173928a9`) applies as it is: on this base alone it gives `14218f5f2241`, after patch 8 `6ee71367496f9675d9378d08ac803ef891a6ca84`. (This page first said `886d5fc06fa9` for the second; that tree held only the step's last commit. The audit found it.)

**Ledger.** Each patch on the one before: 0. From the base, one branch holding patches 1 to 2, 3 or 4: 0. Holding 5 or more: 1, because patch 5 changes lines patch 1 added. So 5, 6, 7 and 8 are each opened from main once the ones before are on it.

Checked on the trees after 5 and after 8: lint 0, build 0, the related tests 1,234 and 1,266 passed, none failed. The full suite has not run on this base.
