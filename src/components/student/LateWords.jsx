import React from 'react';
import { latePointsAnswerWords, lessonLateRuleWords, lessonRulesGivenWords } from '../../../functions/shared/latePointsWords.mjs';

/*
 * LATE POINTS, IN WORDS (the owner's T8): the lesson's rule before the work,
 * what a late answer kept after it, and the rule again on the lesson's grade
 * page, where a family reads with the student. Each caller loads this file only
 * while LATE_POINTS is on, and nothing is drawn for a lesson with today's rules.
 */

/** Before the work, on a lesson that takes late work: one strip the student can put away. `Notice` is AssignmentNotice, passed in so that no page loads it apart. */
export function LateRuleNotice({ assignment, classId, Notice }) {
  const rule = lessonLateRuleWords(assignment, classId);
  return rule ? <Notice assignmentId={assignment.id} kind="lateRule" tone="late" title="Late work">{rule}</Notice> : null;
}

/** The same rule, inside the phone's status panel. */
const LateRuleText = ({ assignment, classId }) => lessonLateRuleWords(assignment, classId);

/** On the question, once it is marked. */
export function LateAnswer({ record }) {
  const words = latePointsAnswerWords(record);
  return words ? <span className="mathmaster-attempt-detail" data-late-points="">{words}</span> : null;
}

/** On the lesson's grade page. */
export function LessonRulesNote({ assignment, classId }) {
  const rule = lessonLateRuleWords(assignment, classId);
  if (!rule) return null;
  return (
    <div
      data-lesson-rules=""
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

const PARTS = { rule: LateRuleNotice, ruleText: LateRuleText, answer: LateAnswer, lesson: LessonRulesNote };
export default function LateWords({ part, ...props }) {
  const Part = PARTS[part];
  return <Part {...props} />;
}
