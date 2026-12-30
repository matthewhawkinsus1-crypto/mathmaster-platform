/*
 * THE DISTRICT ADMINISTRATORS' SCREENS (docs/design/district-admin-2026-12/design.md on
 * claude/district-platform-phase2, approved by the owner with W2 on 2026-12-18; brought to this base by
 * docs/plans/2026-12-29-new-district-setup.md).
 *
 * DISTRICT_ADMIN_SCREENS is THE switch, OFF as shipped. The build turns it into the constant
 * globalThis.__DISTRICT_ADMIN_SCREENS__ (vite.config.js), and every new screen asks that constant:
 *
 *   - src/auth/AuthProvider.jsx and src/App.jsx: the sign-in's districtAdmin label reaches the session and the user;
 *   - src/app/teacher/TeacherWorkspace.jsx: Administration also opens for a district administrator;
 *   - src/app/teacher/administrationView.jsx, src/components/admin/ClassesAdmin.jsx, src/SignInAccess.jsx: the
 *     district administrator's two tabs, Classes and Accounts.
 *
 * Off, each folds to exactly today's code: every built file has the content it had before. On, the screens only show:
 * every action is the server's, which refuses what is not allowed. In node, where nothing defines the constant, it
 * reads undefined: off as well.
 *
 * The approved page's other screen, for the company's own account, is NOT here: what that account may see is the
 * owner's open question.
 *
 * Its row: "The switches" in docs/plans/2026-12-11-what-changes-with-every-switch-off.md.
 */
export const DISTRICT_ADMIN_SCREENS = false;
