// App.jsx's StudentDashboardView in the harness: the page's own view decides (byPageStudentView.mjs).
import Today from '../../../src/components/student/StudentDashboardView.jsx';
import OnDemand from '../../../src/app/student/next/studentHomeOnDemand.js';

export default globalThis.__NEW_STUDENT_VIEW__ ? OnDemand : Today;
