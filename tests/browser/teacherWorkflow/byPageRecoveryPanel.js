// App.jsx's SectionRecoveryPanel in the harness: the page's own view decides (byPageStudentView.mjs).
import Today from '../../../src/components/student/SectionRecoveryPanel.jsx';
import OnDemand from '../../../src/app/student/next/assignmentPageOnDemand.js';

export default globalThis.__NEW_STUDENT_VIEW__ ? OnDemand : Today;
