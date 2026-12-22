// What App.jsx's StudentDashboardView is while NEW_STUDENT_VIEW is on (scripts/lib/studentHomeOnDemand.mjs): both Homes,
// each loaded only when it is drawn (app/lazyScreens.js). With the switch off nothing imports this file.
import { StudentAssignmentsCenter } from '../../lazyScreens.js';

export default StudentAssignmentsCenter.home;
