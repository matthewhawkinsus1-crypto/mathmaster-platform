/*
 * SETTING UP A NEW DISTRICT ON SCREEN (docs/plans/2026-12-29-new-district-setup.md, sections 3.1 to 3.3).
 *
 * DISTRICT_SETUP_SCREENS is THE switch, OFF as shipped. The build turns it into the constant
 * globalThis.__DISTRICT_SETUP_SCREENS__ (vite.config.js). It adds to the district administrator's two tabs
 * (districtAdminScreens.js), so the build refuses it without them. On:
 *
 *   - src/components/admin/ClassesAdmin.jsx: "Set up your district" (src/components/admin/DistrictSetupSteps.jsx) and
 *     today's "Create a class" form;
 *   - src/SignInAccess.jsx: today's forms for adding a teacher and a student;
 *   - Home (ClassContextBar.jsx, NewTeacherHome.jsx, TeacherHome.jsx): an administrator with no class is sent to
 *     Administration, not to "your administrator".
 *
 * Off, each folds to the code before it. On, the screens only ask: the server decides, and until its three "for now"
 * refusals are lifted (section 7 of the design, X2) it refuses each addition. In node, where nothing defines the
 * constant, it reads undefined: off as well.
 *
 * Its row: "The switches" in docs/plans/2026-12-11-what-changes-with-every-switch-off.md.
 */
export const DISTRICT_SETUP_SCREENS = false;

/** The constant's value; refuses the setup screens without the tabs they stand on. */
export const districtSetupConstant = ({ setup = DISTRICT_SETUP_SCREENS, tabs }) => {
  if (setup && !tabs) throw new Error('DISTRICT_SETUP_SCREENS is on and DISTRICT_ADMIN_SCREENS is off: the setup screens stand on the district administrator\'s two tabs.');
  return JSON.stringify(setup === true);
};
