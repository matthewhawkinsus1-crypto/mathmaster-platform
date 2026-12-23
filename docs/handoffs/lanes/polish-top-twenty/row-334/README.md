# Row 334, reproduced

Curriculum Pacing gives every district the same year calendar, the one shipped with the program. This script shows it with two made-up districts and one Algebra I and one Algebra II class in each.

- **Emulator only.** It stops unless a Firestore emulator is running and the project's name starts with `demo-`. Never run it against anything real.
- It reads no student's records: only each made-up district's own classes and its own saved pacing.
- It passes while the fault is there, because it holds that both districts get the same calendar. The day it is fixed, that line fails and is turned round.
- No fix is built. The fix is the integrator's.

```
npx firebase emulators:exec --only firestore --project demo-row-334 \
  --config tests/integration/districtSettingsRead/firebase.json \
  "node --import ./tests/integration/support/emulatorTransactions.mjs --test docs/handoffs/lanes/polish-top-twenty/row-334/two-districts.test.mjs"
```
