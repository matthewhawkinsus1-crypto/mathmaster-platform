/*
 * THE RECOVERY PANEL APP.JSX MAKES FOR AN ASSIGNMENT'S PAGE, while
 * NEW_STUDENT_VIEW is on: its SectionRecoveryPanel.jsx is this file
 * (scripts/lib/studentHomeOnDemand.mjs). With the switch off nothing calls it,
 * and the build leaves it out.
 *
 * The new Home shows no such panel. So its code comes with the page's own
 * (withAssignmentPage, app/lazyScreens.js) and is here before the page is: the
 * page is never drawn without it, and when it cannot load the page fails as
 * its own code does, with Try again.
 */
import { createElement } from 'react';

let RecoveryPanel = null;

/** The Recovery panel App hands the page. */
export default function RecoveryPanelOnDemand(props) {
  return RecoveryPanel ? createElement(RecoveryPanel, props) : null;
}

/** The page's import(), with the panel's. */
export const withAssignmentPage = (load) => () => Promise.all([load(), ...(globalThis.__NEW_STUDENT_VIEW__
  ? [import('../../../components/student/SectionRecoveryPanel.jsx')] : [])]).then(([screen, panel]) => {
  RecoveryPanel = panel.default;
  return screen;
});
