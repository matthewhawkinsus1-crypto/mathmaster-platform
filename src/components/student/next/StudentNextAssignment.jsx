import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState } from 'react';
import { questionAddressFor, studentQuestionEntries } from '../../../app/routes/questionAddress.js';
import { describeClassroomReceipt } from '../../../platform/classroom/classroomReceiptPresentation.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';
import { nextContinueLabel, nextHeaderChips, nextHeaderDates, nextSectionRows, omittedIndicesOf } from '../../../platform/student/nextView/studentNextPage.js';
import { resolveAssignmentPathLaunch } from '../../../platform/path/assignmentPathLaunch.js';
import { gradeIsHeld, nextGradeCell } from '../../../platform/student/nextView/studentNextWork.js';
import { OPEN_NOTICE, describeOpenNotice } from '../../../platform/student/studentOpenGate.js';
import { PRACTICE_SKILL_LABEL, RESULT_STEP, describeResultNextStep, resultTryAgainLabel } from '../../../platform/student/studentResultNextStep.js';
import { WAITING_FOR_TEACHER, lateAnswerWords } from '../../../platform/student/lateAnswerWords.js';
import useMyLateAnswers from '../../../platform/student/useMyLateAnswers.js';
import { LATE_PASS_OFFER } from '../../../platform/rewards/latePassCandidates.js';
import ExtensionNote from '../ExtensionNote.jsx';
import GradeSectionBreakdown from '../GradeSectionBreakdown.jsx';
import TestCycleGradeBreakdown from '../TestCycleGradeBreakdown.jsx';
import WorkloadReceipt from '../WorkloadReceipt.jsx';
import StudentNextAnswerHistory from './StudentNextAnswerHistory.jsx';
import useStudentNextLatePass from './useStudentNextLatePass.js';
import { NextChip, NextGrade, nextSupportClass } from './StudentNextParts.jsx';
import { NextLatePassDialog, NextTabs } from './StudentNextListParts.jsx';

// Late points in words; no file of a build with the switch off holds them.
const LateWords = globalThis.__LATE_POINTS__ ? lazy(() => import('../LateWords.jsx')) : null;

/*
 * ONE ASSIGNMENT, IN THE NEW STUDENT VIEW (design screens 03 and p03; the
 * build's slice 3): "how far am I, what is it worth, what now?"
 *
 * It takes exactly the props today's result page takes
 * (StudentAssignmentResult.jsx), plus `next` (App's Late Pass, rewards and
 * student), and keeps what that page promises: why a start landed here is
 * said first and takes focus; a held grade is words; trying closed work again
 * is an action with no credit, never an arrival. Review My Work is today's
 * own panel (`reviewPanel`), so its Late Pass choice still comes before the
 * solutions; it is drawn when "My answers" is first opened.
 *
 * The way back is the frame's one Up place, so the page draws none.
 */
const CLOSED_LATE_PASS = 'This work is closed. A Late Pass can open it again.';
const HOW_RECOVERY_WORKS = 'When the Warm-Up or exit ticket closes, your teacher may open a Recovery: a second try with new questions. It shows here, and it can only raise your score.';

function ChangesList({ changes }) {
  if (!changes.length) return <p className="svn-muted">Nothing has changed on this assignment.</p>;
  return (
    <ul className="svn-bullets">
      {changes.map((item) => (
        <li key={item.key}>{item.text}{item.reasonText ? <span className="svn-muted svn-block">Reason: {item.reasonText}</span> : null}</li>
      ))}
    </ul>
  );
}

/** A phone row that opens its own part of the page, in place. */
function PhoneFold({ title, sub = null, open, onToggle, children, headingRef = null }) {
  const id = useId();
  return (
    <div className="svn-fold">
      <h2 className="svn-fold__h">
        <button ref={headingRef} type="button" className="svn-prow" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="svn-prow__main"><span className="svn-title">{title}</span>{sub && <span className="svn-muted">{sub}</span>}</span>
          <span className="svn-chev" aria-hidden="true">{open ? '⌄' : '›'}</span>
        </button>
      </h2>
      <div id={id} className="svn-fold__body" hidden={!open}>{open ? children : null}</div>
    </div>
  );
}

export default function StudentNextAssignment({
  entry, sectionLabel = null, supportPresentation = {}, onReviewWork = null, onPractice = null, practiceSkillFor = null, onPracticeSkill = null,
  notice = null, changes = [], extensionWords = null, onViewAllGrades = null, onViewAllAssignments = null, onBackToHome = null,
  onExportPdf = null, recoveryPanel = null, todayEntry = null, onContinue = null, upNext = null, onUpNext = null,
  reviewPanel = null, nowValue = undefined, next = null, studentId = null, watchLateAnswers = undefined,
}) {
  const phone = useStudentFrameLayout() === STUDENT_LAYOUT.PHONE;
  const [mountedAt] = useState(() => Date.now());
  const at = nowValue ?? mountedAt;
  const [hidden] = useGradesHidden(next?.student?.id);
  const frozen = entry?.frozen === true;
  const practiceSkill = onPracticeSkill && practiceSkillFor ? resolveAssignmentPathLaunch(practiceSkillFor) : null;
  // Only closed work can use a Late Pass, so only closed work asks about one.
  const latePass = useStudentNextLatePass(frozen ? next : null, at);
  const [spending, setSpending] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [part, setPart] = useState('sections');
  const [openParts, setOpenParts] = useState({});
  const panelId = useId();
  const noticeRef = useRef(null);
  const chancesRef = useRef(null);
  // A start that bounced here says why, and focus goes to the reason.
  useEffect(() => { if (notice) noticeRef.current?.focus(); }, [notice]);

  const step = useMemo(() => describeResultNextStep({ entry, todayEntry, upNext, nowValue: at }), [entry, todayEntry, upNext, at]);
  const rows = useMemo(() => nextSectionRows({ entry, todayEntry, nowValue: at }), [entry, todayEntry, at]);
  const address = useMemo(() => (step.kind === RESULT_STEP.CONTINUE && step.questionIndex !== null && entry?.assignment && !entry.isTestCycle
    ? questionAddressFor(studentQuestionEntries(entry.assignment, { omittedIndices: omittedIndicesOf(todayEntry) }), step.questionIndex) : null), [step, entry, todayEntry]);

  const late = lateAnswerWords(entry, useMyLateAnswers(studentId, watchLateAnswers)[entry?.assignmentId]);
  if (!entry) {
    return (
      <main className={nextSupportClass(supportPresentation)} data-student-next="assignment">
        <section className="svn-card">
          <h1 className="svn-h1">That assignment is not available</h1>
          <p>It is not assigned to your class, or your teacher took it down. Your other grades are still here.</p>
          <div className="svn-buttons">
            <button type="button" className="svn-button svn-button--primary" onClick={() => onViewAllAssignments?.()}>All assignments</button>
            <button type="button" className="svn-button" onClick={() => onViewAllGrades?.()}>All grades</button>
            <button type="button" className="svn-button" onClick={() => onBackToHome?.()}>Home</button>
          </div>
        </section>
      </main>
    );
  }

  const closedByTeacher = notice?.kind === OPEN_NOTICE.PAUSED || notice?.kind === OPEN_NOTICE.ARCHIVED || Boolean(entry.closedByTeacher);
  const shownNotice = notice || (entry.closedByTeacher ? describeOpenNotice({ kind: entry.closedByTeacher }) : null);
  const dates = nextHeaderDates(entry, { nowValue: at });
  const held = gradeIsHeld(entry);
  const grade = nextGradeCell(entry);
  const receipt = describeClassroomReceipt({ receipt: entry.classroomReceipt, mathMasterGrade: entry.overall?.score });
  const showsClassroom = receipt.present && receipt.grade !== null && receipt.studentVisible && !entry.feedbackHeld;
  const canContinue = step.kind === RESULT_STEP.CONTINUE && !closedByTeacher;
  // What is left here is its Recovery, on this page.
  const canRecoverNow = step.kind === RESULT_STEP.RECOVERY && !closedByTeacher;
  const continueLabel = canRecoverNow ? 'Open Recovery' : nextContinueLabel(step, { address, sectionLabel: rows.find((row) => row.role === address?.section)?.label });
  const latePassFor = latePass.passesHeld > 0 && latePass.windows.length === 0 && latePass.candidates.some((item) => item.assignmentId === entry.assignmentId);
  const canTryAgain = entry.practiceAvailable && step.kind !== RESULT_STEP.EXCUSED && !closedByTeacher;

  // Only a lesson with a Warm-Up or an exit ticket can have a Recovery.
  const canRecoverLater = !frozen && step.kind !== RESULT_STEP.EXCUSED && rows.some((row) => row.role === 'warmup' || row.role === 'dol');

  const toggle = (id) => setOpenParts((parts) => ({ ...parts, [id]: !parts[id] }));
  const showAnswers = () => { if (phone) setOpenParts((parts) => ({ ...parts, answers: true })); else setPart('answers'); };
  const showChances = () => {
    if (phone) setOpenParts((parts) => ({ ...parts, chances: true }));
    chancesRef.current?.focus();
  };
  const start = () => (canRecoverNow ? showChances() : onContinue?.(entry.assignmentId, step.questionIndex ?? undefined));
  const hasPrimary = canContinue || canRecoverNow;
  const pressSection = (row) => {
    if (row.action.kind === 'continue') onContinue?.(entry.assignmentId, row.action.questionIndex ?? undefined);
    else if (row.action.kind === 'recovery') showChances();
    else showAnswers();
  };

  const reviewAgain = entry.reviewAvailable && !reviewPanel && !closedByTeacher;
  const answers = (
    <>
      {reviewPanel || (
        <p>
          {entry.feedbackHeld ? 'Your teacher is holding the feedback. Your answers and the solutions show here when it is released.'
            : frozen ? 'There are no answers to look back at here.'
              : 'Your answers and the solutions show here after this assignment closes.'}
        </p>
      )}
      {reviewAgain && <button type="button" className="svn-button" onClick={() => onReviewWork?.(entry.assignmentId)}>Review My Work</button>}
      <StudentNextAnswerHistory />
    </>
  );
  const chances = (
    <>
      {latePassFor && (
        <div className="svn-stack">
          <p>{CLOSED_LATE_PASS}</p>
          <button type="button" className="svn-button svn-button--primary" onClick={() => setSpending({ assignmentId: entry.assignmentId, title: entry.title })}>{LATE_PASS_OFFER.useLabel}</button>
        </div>
      )}
      {recoveryPanel || (canRecoverLater && !latePassFor && <p>{HOW_RECOVERY_WORKS}</p>)}
      {canTryAgain && (
        <div className="svn-stack">
          <p>You can try the questions again for practice. It does not change your grade.</p>
          <button type="button" className="svn-button" data-result-try-again onClick={() => onPractice?.(entry.assignmentId)}>{resultTryAgainLabel(sectionLabel)}</button>
        </div>
      )}
    </>
  );
  const hasChances = Boolean(latePassFor || recoveryPanel || canTryAgain || canRecoverLater);

  const tools = [
    onExportPdf && !closedByTeacher && !entry.isTestCycle && (
      <button
        key="pdf" type="button" className="svn-button" disabled={exporting}
        onClick={() => { setExporting(true); Promise.resolve(onExportPdf(entry.assignmentId)).finally(() => setExporting(false)); }}
      >
        {exporting ? 'Getting the PDF…' : 'Export PDF'}
      </button>
    ),
    entry.practiceAvailable && step.kind !== RESULT_STEP.EXCUSED && practiceSkill && (
      <button key="skill" type="button" className="svn-button" onClick={() => onPracticeSkill(practiceSkill.teksCode)}>{PRACTICE_SKILL_LABEL}</button>
    ),
  ].filter(Boolean);

  const header = (
    <section className={phone ? 'svn-head' : 'svn-card svn-head'}>
      <div className="svn-head__main">
        <h1 className="svn-h1">{entry.title}</h1>
        <p className="svn-muted">
          {dates.closed ? <>Closed {dates.last || dates.due}</> : dates.due ? <>Due <strong>{dates.due}</strong>{dates.last && <> · late work accepted until {dates.last}</>}</> : 'No due date'}
          {!phone && entry.gradingPeriod?.label && <> · {entry.gradingPeriod.label}</>}
          {sectionLabel && <> · {sectionLabel}</>}
        </p>
        <div className="svn-chips">{(late?.headline ? [{ kind: 'progress', icon: '◷', text: WAITING_FOR_TEACHER }] : nextHeaderChips(entry, todayEntry, { nowValue: at })).map((item) => <NextChip key={item.text} chip={item} />)}</div>
        <ExtensionNote words={extensionWords} />
      </div>
      {hasPrimary && !phone && <button type="button" className="svn-button svn-button--primary svn-button--big" onClick={start}>{continueLabel}</button>}
    </section>
  );
  const why = shownNotice && (
    <section className="svn-card svn-notice" data-result-notice={shownNotice.kind}>
      <h2 ref={noticeRef} tabIndex={-1} className="svn-h2">{shownNotice.title}</h2>
      <p>{shownNotice.text}</p>
    </section>
  );
  // Never beside the page's own Continue: one thing to do at a time.
  const nextUp = !canContinue && !canRecoverNow && (step.upNext || step.kind === RESULT_STEP.WAITING) && (
    <section className="svn-card svn-next">
      <div className="svn-next__main">
        {step.kind === RESULT_STEP.WAITING && <p><strong>Nothing here is open right now.</strong>{step.waitText ? ` ${step.waitText}.` : ''}</p>}
        {step.upNext && <p><span className="svn-eyebrow">Up next</span> <strong>{step.upNext.assignment?.title || step.upNext.headline}</strong></p>}
      </div>
      {step.upNext && <button type="button" className="svn-button svn-button--primary" aria-label={`${step.upNext.actionLabel || 'Open'}: ${step.upNext.assignment?.title || step.upNext.headline}`} onClick={() => onUpNext?.(step.upNext)}>{step.upNext.actionLabel || 'Open'}</button>}
    </section>
  );
  const gradeCard = (
    <section className="svn-card svn-gradecard" aria-labelledby={`${panelId}-grade`}>
      <h2 id={`${panelId}-grade`} className="svn-eyebrow">{frozen ? 'Your grade · closed' : 'Grade so far'}</h2>
      {late?.headline ? <p className="svn-big svn-big--words">{late.headline}</p>
        : <p className={held ? 'svn-big svn-big--words' : 'svn-big'}><NextGrade grade={grade} hidden={hidden} /></p>}
      {late && <p data-late-answers="">{late.sentence} {late.canChange}</p>}
      {held && <p className="svn-muted">Your work is saved. The grade shows here when your teacher releases it. It is not a zero.</p>}
      {!held && grade.kind === 'number' && !frozen && !entry.isTestCycle && entry.overall?.unanswered > 0 && <p className="svn-muted">Questions you have not answered yet count as 0 for now.</p>}
      {entry.exclusionText && !late?.headline && <p className="svn-muted">{entry.exclusionText}</p>}
      <WorkloadReceipt receipt={entry.workloadReceipt} showGrade={!hidden && !entry.feedbackHeld && entry.displayGrade !== null} />
      {showsClassroom && !hidden && <p data-classroom-receipt>Google Classroom shows <strong>{receipt.grade}%</strong> · {receipt.isFinal ? 'final' : 'not final'}</p>}
      {globalThis.__LATE_POINTS__ && !entry.isTestCycle ? <Suspense fallback={null}><LateWords part="lesson" assignment={entry.assignment} classId={entry.classId} /></Suspense> : !entry.feedbackHeld && <TestCycleGradeBreakdown entry={entry} hidden={hidden} />}
      <button type="button" className="svn-button" onClick={() => onViewAllGrades?.()}>See it in Grades <span aria-hidden="true">→</span></button>
    </section>
  );

  // A Test Cycle, or work the "Today" list does not hold, has no section states: today's own score breakdown, never while held.
  const noRows = entry.isTestCycle
    ? <p>{todayEntry?.testCycle?.detail || 'Open the test to see what is next.'}</p>
    : held || entry.feedbackHeld || hidden ? <p>This assignment has no sections to show.</p> : <GradeSectionBreakdown sections={entry.sections} />;
  const actionButton = (row) => row.action && !(row.action.kind === 'answers' && !reviewPanel) && (
    <button type="button" className={`svn-button${row.action.kind === 'continue' ? ' svn-button--soft' : ''}`} aria-label={`${row.action.label}: ${row.label}`} onClick={() => pressSection(row)}>{row.action.label}</button>
  );

  if (phone) {
    return (
      <main className={nextSupportClass(supportPresentation)} data-student-next="assignment" data-docked={hasPrimary ? '' : undefined}>
        {header}{why}{nextUp}{gradeCard}
        <section aria-labelledby={`${panelId}-sections`}>
          <h2 id={`${panelId}-sections`} className="svn-h2 svn-h2--list">Sections</h2>
          <div className="svn-card svn-card--flush">
            {rows.length === 0 ? <div className="svn-pad">{noRows}</div> : (
              <ul className="svn-list">
                {rows.map((row) => {
                  const button = Boolean(actionButton(row));
                  const Row = button ? 'button' : 'div';
                  return (
                    <li key={row.role}>
                      <Row {...(button ? { type: 'button', onClick: () => pressSection(row) } : {})} className="svn-prow" data-next-section={row.role}>
                        <span className="svn-prow__main">
                          <span className="svn-title">{row.label}</span>
                          <NextChip chip={{ ...row.chip, text: row.answeredText !== '—' && !row.why ? `${row.chip.text} · ${row.answeredText}` : row.chip.text }} />
                          {(row.why || row.countsText !== '—') && <span className="svn-muted">{[row.why, row.countsText !== '—' && `Counts ${row.countsText}`].filter(Boolean).join(' · ')}</span>}
                        </span>
                        {row.grade.kind !== 'none' && <NextGrade grade={row.grade} hidden={hidden} />}
                        {button && <><span className="svn-sr">{row.action.label}</span><span className="svn-chev" aria-hidden="true">›</span></>}
                      </Row>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
        <div className="svn-card svn-card--flush">
          <PhoneFold title="My answers and solutions" open={openParts.answers === true} onToggle={() => toggle('answers')}>{answers}</PhoneFold>
          <PhoneFold title={changes.length ? `What changed · ${changes.length}` : 'What changed'} open={openParts.changes === true} onToggle={() => toggle('changes')}><ChangesList changes={changes} /></PhoneFold>
          {hasChances && <PhoneFold title="Second chances" sub={recoveryPanel || latePassFor ? 'You have one here.' : null} open={openParts.chances === true} onToggle={() => toggle('chances')} headingRef={chancesRef}>{chances}</PhoneFold>}
          {tools.length > 0 && <PhoneFold title="More" sub={[tools.some((tool) => tool.key === 'pdf') && 'Export PDF', tools.some((tool) => tool.key === 'skill') && PRACTICE_SKILL_LABEL].filter(Boolean).join(' · ')} open={openParts.more === true} onToggle={() => toggle('more')}><div className="svn-buttons">{tools}</div></PhoneFold>}
        </div>
        {hasPrimary && <div className="svn-dock"><button type="button" className="svn-button svn-button--primary svn-button--big" onClick={start}>{continueLabel}</button></div>}
        <NextLatePassDialog start={spending} latePass={latePass} nowValue={at} onClose={() => setSpending(null)} />
      </main>
    );
  }

  const tabs = [{ id: 'sections', label: 'Sections' }, { id: 'answers', label: 'My answers' }, { id: 'changes', label: 'What changed', count: changes.length || undefined }];
  return (
    <main className={nextSupportClass(supportPresentation)} data-student-next="assignment">
      <div className="svn-split">
        <div className="svn-column">
          {header}{why}{nextUp}
          <section className="svn-card svn-card--flush">
            <NextTabs label="Parts of this page" tabs={tabs} active={part} onSelect={setPart} panelId={panelId} className="svn-tabs--inset" />
            <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-tab-${part}`} className={part === 'sections' && rows.length ? undefined : 'svn-pad'}>
              {part === 'answers' && answers}
              {part === 'changes' && <ChangesList changes={changes} />}
              {part === 'sections' && (rows.length === 0 ? noRows : (
                <table className="svn-table">
                  <thead>
                    <tr><th scope="col">Section</th><th scope="col">Status</th><th scope="col">Answered</th><th scope="col" className="svn-num">Score</th><th scope="col" className="svn-num">Counts</th><th scope="col"><span className="svn-sr">Open</span></th></tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.role} data-next-section={row.role}>
                        <th scope="row" className="svn-title">{row.label}</th>
                        <td><NextChip chip={row.chip} /></td>
                        <td className="svn-muted">{row.answeredText}</td>
                        <td className="svn-num"><NextGrade grade={row.grade} hidden={hidden} /></td>
                        <td className="svn-num svn-muted">{row.countsText}</td>
                        <td className="svn-actions">{actionButton(row) || (row.why && <span className="svn-muted svn-why">{row.why}</span>)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </div>
          </section>
          {tools.length > 0 && <section className="svn-card svn-tools" aria-label="Tools"><span className="svn-eyebrow" aria-hidden="true">Tools</span>{tools}</section>}
        </div>
        <div className="svn-column">
          {gradeCard}
          {hasChances && <section className="svn-card"><h2 ref={chancesRef} tabIndex={-1} className="svn-h2">Second chances</h2>{chances}</section>}
        </div>
      </div>
      <NextLatePassDialog start={spending} latePass={latePass} nowValue={at} onClose={() => setSpending(null)} />
    </main>
  );
}
