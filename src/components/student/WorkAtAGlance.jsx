import React, { useEffect, useState } from 'react';
import { ATTENTION_LABEL, ATTENTION_ORDER, countAttention, describeAssignmentStanding } from '../../platform/student/assignmentStanding.js';

/*
 * HOW MUCH IS WAITING, AT A GLANCE — AND ONE PRESS TO IT.
 *
 * Home answers "what should I do now?" with one card. A student also arrives
 * with "what else is there?": what is late or missing, what is due today,
 * what can still be raised. Those lived in folded groups down the page, and
 * the answer was a scroll and a count in the head.
 *
 * This is that answer in one row under the next action: up to three counts,
 * each a button that opens Assignments on exactly the work it counts. A count
 * of nothing is not drawn, so a caught-up student sees no row at all, and
 * Home stays one decision, not a dashboard.
 *
 * It counts with the rule the Assignments list files rows by
 * (assignmentStanding.js), from what Home was already handed: the dashboard's
 * every entry, the open Recoveries and what the server reopened. So the
 * number here and the rows it opens are the same number. It decides nothing
 * and reads no clock of its own.
 *
 * Loaded after Home's first draw (StudentDashboardView.jsx): it and the words
 * it counts with are not in the first load.
 */

/** { lateOrMissing, dueToday, secondChance } for everything on the dashboard. */
export const attentionCountsFor = ({ dashboard = null, recoveryOpportunities = [], reopenedByAssignment = {} } = {}) => countAttention(
  (dashboard?.allEntries || []).map((entry) => describeAssignmentStanding({
    entry,
    recovery: (recoveryOpportunities || []).filter((opportunity) => opportunity.assignmentId === entry.assignment?.id),
    reopened: reopenedByAssignment?.[entry.assignment?.id],
    nowValue: dashboard?.nowValue,
  })),
);

const TONE = {
  lateOrMissing: { background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', border: 'var(--mm-warning-border-soft)' },
  dueToday: { background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', border: 'var(--mm-primary-border)' },
  secondChance: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
};

/*
 * THE RESTROOM PASS'S STARTER (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4 and 11; build step 3).
 * This file is already fetched after Home's first draw, for every student, so the pass starts here and adds nothing
 * to the first load. With RESTROOM_PASS_MAY_ASK false (as shipped) the starter asks nothing and fetches nothing: no
 * call, no import(). With it true, it asks the server once after Home has drawn (restroomPassStart.js) and draws the
 * pass's card only when the answer is "on". Turning it true is one Hosting release (design N14). The teacher's
 * starter (step 4) holds its own copy; a test holds the two equal.
 */
const RESTROOM_PASS_MAY_ASK = false;

function RestroomPassStarter() {
  const [started, setStarted] = useState(null);
  useEffect(() => {
    let live = true;
    if (RESTROOM_PASS_MAY_ASK) {
      import('../../platform/restroomPass/restroomPassStart.js')
        .then(({ startRestroomPass }) => startRestroomPass())
        .then((found) => { if (live && found) setStarted(found); })
        .catch(() => {});
    }
    return () => { live = false; };
  }, []);
  if (!started) return null;
  const { Card, client, answer } = started;
  return <Card client={client} answer={answer} />;
}

export default function WorkAtAGlance({ dashboard = null, recoveryOpportunities = [], reopenedByAssignment = {}, onOpen = null }) {
  const counts = attentionCountsFor({ dashboard, recoveryOpportunities, reopenedByAssignment });
  const shown = ATTENTION_ORDER.filter((attention) => counts[attention] > 0);
  const glance = shown.length && onOpen ? (
    <nav aria-label="Your work at a glance" data-work-at-a-glance style={{ margin: '0 0 18px' }}>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {shown.map((attention) => (
          <li key={attention} style={{ flex: '1 1 150px', minWidth: 0, display: 'flex' }}>
            <button
              type="button"
              data-glance={attention}
              onClick={() => onOpen(attention)}
              style={{
                appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit', cursor: 'pointer',
                flex: '1 1 auto', minHeight: 56, padding: '8px 14px', borderRadius: 12,
                display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                border: `2px solid ${TONE[attention].border}`, background: TONE[attention].background, color: TONE[attention].color,
              }}
            >
              <span style={{ fontSize: 'calc(24 * var(--mm-px))', fontWeight: 1000, lineHeight: 1 }}>{counts[attention]}</span>
              <span style={{ fontSize: 'calc(14 * var(--mm-px))', fontWeight: 900, lineHeight: 1.2 }}>{ATTENTION_LABEL[attention]}</span>
              <span aria-hidden="true" style={{ marginLeft: 'auto', fontWeight: 900 }}>→</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  ) : null;
  return (
    <>
      <RestroomPassStarter />
      {glance}
    </>
  );
}
