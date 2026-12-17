/*
 * THE SWITCH FOR "PASTE A LIST" (docs/plans/2026-12-17-pasted-list-rostering-design.md).
 *
 * Off as shipped. Off, Sign-in Access draws no "Paste a list…" button, the
 * dialog's code is never requested, and the single "Create student account"
 * form is exactly as before. On, the button is drawn for whoever may use the
 * single form (SignInAccess.jsx, canCreateStudents) and no one else.
 * Its row: "The switches" in docs/plans/2026-12-11-what-changes-with-every-switch-off.md.
 */
export const PASTED_LIST_ROSTERING = false;
