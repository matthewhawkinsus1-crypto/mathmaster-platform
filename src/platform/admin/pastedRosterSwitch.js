/*
 * THE SWITCH FOR "PASTE A LIST" (docs/plans/2026-12-17-pasted-list-rostering-design.md).
 *
 * On as shipped (the owner's yes to Q108, 2026-12-21). On, Sign-in Access draws
 * "Paste a list…" for whoever may use the single "Create student account" form
 * (SignInAccess.jsx, canCreateStudents: today the root administrator only) and
 * for no one else; the dialog's code is requested only when it is pressed. Off,
 * no button is drawn and the dialog's code is never requested.
 * Its row: "The switches" in docs/plans/2026-12-11-what-changes-with-every-switch-off.md.
 */
export const PASTED_LIST_ROSTERING = true;
