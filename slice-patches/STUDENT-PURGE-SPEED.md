# The student purge in less time

A patch for `main`, on top of the merged deletion fix (#966). Not audited yet, not merged.

- Base: `main` at `60a4f37aa6169f4d318b66ae6d9a402c39324525`
- Apply: `git apply --index slice-patches/STUDENT-PURGE-SPEED.patch`
- Patch sha256: `9aa730f2dd6c4e8a6fd6abef762502aba1e9826143a49d10e135867b834a0d40`
- Tree after: `41de47d0f2b9994f80fde4bcf6268cd29c66fbe0`

It deletes and rewrites the same records, several at a time. Why each change: `docs/plans/switch-ledger/notes/student-purge-speed.md` (in the patch).
