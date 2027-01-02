# Set-up codes, one switch per district: cut again on the launch line's tip, with the owner's answers built

**Base: `b27256ecaeb3`, the tip of `claude/lane-after-release-set`, tree `a643a2611d11`.** Not Monday's end tree: set-up codes themselves are in step 1 of the launch line and not on Monday's list, so there is nothing there for these to change.

**On step 1 joined with Monday's list** (the line's own rehearsal, tree `05447ce8c30d`) every line of the product and of the owner's command goes on unchanged. Three other places need joining by hand there: the table row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (01 and 04), the ledger record `docs/plans/switch-ledger/functions/accountsFunctions.js.json` (02), and one import line of `tests/browser/realRules/studentFirstSignIn.mjs` (04). To be done once, when the real join is there.

Apply in number order with `git apply --index`.

| Patch | What it does | Tree after |
| --- | --- | --- |
| 01 | Whether a district uses set-up codes: its own setting, and the switch. A new district has them off (Q1009). | `4779dae6e458` |
| 02 | The count kept for a class code. **No switch: it acts at once.** Detail with the owner. | `61d247926729` |
| 03 | The server asks the district's own setting. Turned off, codes given out stop at once; unused ones work again if turned on before their last day (Q1011). Off. | `12c784c88e4f` |
| 04 | Once districts can differ: one first-time line for everyone (Q1012), and the PIN box for everyone after a code is refused (Q881). Off. | `27fc5e7cf25b` |
| 05 | The owner's command for one district (Q1010). A dry run unless told otherwise. Nobody here has run it on anything real. | `13ad8498a15f` |

01 to 03 are the patches of `../set-up-codes-by-district/`, which an audit took, cut again on this base. Two things differ: the switch is in `functions/shared/setupCodesSwitch.mjs`, so that the sign-in page is built with the same one; and one check in `linkGoogleAccount` follows the PIN to its new place on this base.

**The switch is `SETUP_CODES_BY_DISTRICT`, off.** With it off the built site is the base's, byte for byte.

**With it on, before a second district is known, nothing changes.** After that, for everyone:

- The first-time line: "First time here, or was your PIN reset? Enter the code your teacher gave you and choose a PIN."
- Connecting Google: after a refused code the page still says what was wrong, and offers the PIN box: "Have a PIN already? Type it here. If not, leave this empty." A student whose district uses set-up codes connects with their PIN. One whose district uses class codes still needs the class code.
- If neither the code nor the PIN opens the ID: "Those do not match. Check your student ID, the code and the PIN, or ask your teacher."

The last two sentences are this lane's words, **on a recommendation, not yet the owner's.**

**The owner's command** (05): `node scripts/set-district-setup-codes.mjs --project <id> --district <id> --set on|off --operator-email <email>` shows the change and writes nothing; the top of the file says how to write it. It refuses "on" while the switch is off.
