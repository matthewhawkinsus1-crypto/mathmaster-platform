import React, { useEffect, useState } from 'react';
import { getLatePassClassSummary } from '../../platform/rewards/rewardsClient.js';
import { latePassClassLineWords } from '../../platform/rewards/teacherRewardsModel.js';

/*
 * THE GRADEBOOK'S LATE PASS LINE (docs/plans/2026-12-04-late-pass.md, phase 4):
 * "Late Passes this marking period: 12 used, 9 finished in time."
 *
 * One callable when the gradebook shows a class (getLatePassClassSummary,
 * the class's teacher of record only, checked on the server). Nothing shows
 * while it loads or if it fails: the gradebook never waits on this line.
 */

export default function LatePassClassLine({ classId }) {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    let live = true;
    setSummary(null);
    if (!classId) return undefined;
    getLatePassClassSummary({ classId })
      .then((result) => { if (live) setSummary(result && Number.isFinite(Number(result.used)) ? result : null); })
      .catch(() => { if (live) setSummary(null); });
    return () => { live = false; };
  }, [classId]);
  if (!summary) return null;
  return (
    <p data-qa="late-pass-class-line" style={{ margin: '0 0 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
      {typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new' ? latePassClassLineWords(summary) : <>⏰ {latePassClassLineWords(summary)}</>}
    </p>
  );
}
