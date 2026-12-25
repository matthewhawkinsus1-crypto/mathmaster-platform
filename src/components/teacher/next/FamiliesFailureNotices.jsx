/*
 * FAMILIES → FAILURE NOTICES (plan section 2; audit finding 11).
 *
 * The same screen Parent Contact shows under "Failure notices"
 * (TeamsFailureNotices, unchanged: one message a class to the families of
 * students below passing, sent through TEAMS Email Parents; teacher of record
 * only). Here it has its own tab, and opens on the top bar's class. The
 * classic screen opened on the first class in the list, which was a test
 * class, and the server refused it.
 */
import { Suspense, lazy, useMemo } from 'react';
import { noticeClasses } from '../../../platform/teacher/nextView/familiesModel.js';
import { PageSaysTheTitle } from '../pageSaysTheTitle.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

const TeamsFailureNotices = lazy(() => import('../TeamsFailureNotices.jsx'));

/** The class the Outlook link opens on: the one the notices opened on (null: none offered, the tab as it is). */
export const outlookClass = (offered) => (offered?.opensOn ? { classId: offered.opensOn.classId, classPeriod: offered.opensOn.period || null } : null);

export default function FamiliesFailureNotices({ classes = [], contacts = [], activeClassId = null, teacherEmail = '', isRootAdmin = false, nowValue = Date.now(), onOpenTab }) {
  const offered = useMemo(() => noticeClasses({ classes, activeClassId, teacherEmail, isRootAdmin }), [classes, activeClassId, teacherEmail, isRootAdmin]);
  return (
    <div className="tn-home">
      <div className="tn-home__head">
        <h2 className="tn-home__title">Failure notices</h2>
        <span className="tw-row">
          <span className="tw-muted tw-small">{offered.opensOn ? offered.opensOn.name || offered.opensOn.period : ''}</span>
          {/* The Outlook of the class this screen is on, which is not always the top bar's (re-review, finding 14). */}
          <button type="button" className="tw-link tw-small" onClick={() => onOpenTab('gradeTransfer', 'outlook', outlookClass(offered))}>Outlook: who can still pass</button>
        </span>
      </div>
      <details className="tn-help">
        <summary>How this works</summary>
        <p>One message for a class, to the families of its students who are below passing. TEAMS sends it (Email Parents) and adds each student&apos;s grade. You check the list and the words first. Only the class&apos;s teacher of record can send.</p>
      </details>
      {offered.notYours && <p className="tw-notice" data-tone="warning">You are not the teacher of record for the class in the top bar, so it is not offered here.</p>}
      {offered.classes.length === 0
        ? <p className="tn-empty">You have no class to send notices for.</p>
        // Opens on the first class it is given: the top bar's. A change of class starts it afresh.
        : <PageSaysTheTitle.Provider value><Suspense fallback={<p role="status" className="tn-empty">Loading…</p>}><TeamsFailureNotices key={offered.opensOn.classId} classes={offered.classes} contacts={contacts} nowValue={nowValue} /></Suspense></PageSaysTheTitle.Provider>}
    </div>
  );
}
