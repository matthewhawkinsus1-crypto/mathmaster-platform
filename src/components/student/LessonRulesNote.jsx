import React from 'react';
import { lessonLateRuleWords, lessonRulesGivenWords } from '../../../functions/shared/latePointsWords.mjs';

/*
 * The rules a lesson was given with, on its grade details, where a family
 * reads with the student (the owner's T8). Nothing is drawn for a lesson with
 * today's rules.
 */
export default function LessonRulesNote({ assignment = null, classId = null }) {
  const rule = lessonLateRuleWords(assignment, classId);
  if (!rule) return null;
  return (
    <div
      data-lesson-rules
      style={{
        marginTop: 12, padding: '10px 12px', borderRadius: 8, background: 'var(--mm-surface-sunken)', border: '1px solid var(--mm-border-soft)',
        color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.5, textAlign: 'left', overflowWrap: 'anywhere',
      }}
    >
      <strong>The rules for this lesson. </strong>{rule}
      <span style={{ display: 'block', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{lessonRulesGivenWords(assignment, classId)}</span>
    </div>
  );
}
