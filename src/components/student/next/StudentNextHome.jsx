import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import useMyTeamsGrades from '../../../platform/student/useMyTeamsGrades.js';
import { firstOpenLiveQuestionIndex } from '../../../platform/student/liveSectionEntry.js';
import { STUDENT_DESTINATION } from '../../../platform/student/navigationModel.js';
import { whatChangedUpdatesLabel } from '../../../platform/student/whatChangedModel.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';
import { NEXT_TAB, buildNextAssignments } from '../../../platform/student/nextView/studentNextWork.js';
import { HOME_ROWS, HOME_WAY, nextHomeAction, nextHomeGrade, nextHomePath, nextHomeRows, nextHomeWays, otherLiveWork } from '../../../platform/student/nextView/studentNextHome.js';
import BuildStamp from '../BuildStamp.jsx';
import ClassPointsCelebrations from '../ClassPointsCelebrations.jsx';
import DOLCountdown from '../DOLCountdown.jsx';
import HiddenGradeMask from '../HiddenGradeMask.jsx';
import useStudentNextLatePass from './useStudentNextLatePass.js';
import { NextChip, NextGrade, nextSupportClass } from './StudentNextParts.jsx';

/*
 * HOME, IN THE NEW STUDENT VIEW (design screens 01 and p01; the build's
 * slice 4): "what now, and how am I doing?"
 *
 * Drawn only inside the new view's frame, from the same props today's Home
 * takes, plus `next`: App's Grade Center, ways to raise, Late Pass, weekly
 * Path and student. Everything it says is decided in studentNextHome.js.
 *
 * The laptop has two columns; a tablet has one, the side cards after the
 * list. A phone is a glance: the grade, what is due next, one row each for
 * raising the grade and My Math Path, and the open Warm-Up or exit ticket in
 * a bar above the bottom bar, on Home only.
 */

// The restroom pass starts from this file, so Home draws it once, as today's does (WorkAtAGlance.jsx).
const WorkAtAGlance = lazy(() => import('../WorkAtAGlance.jsx').catch(() => ({ default: () => null })));

const Arrow = () => <span aria-hidden="true">→</span>;
const Chevron = () => <span className="svn-chev" aria-hidden="true">›</span>;
const Left = ({ endsAt }) => (endsAt ? <strong className="svn-nowrap"><DOLCountdown endsAt={endsAt} /> left</strong> : null);

export default function StudentNextHome({
  dashboard, student = null, supportPresentation = {}, nextAction = null,
  onStartAssignment = null, onOpenResult = null, onOpenMathPath = null, onNavigate = null,
  liveChallengeInvite = null, onOpenLiveChallenge = null, classPoints = null,
  whatChangedPanel = null, whatChangedUnseenCount = 0,
  recoveryOpportunities = [], onOpenRecovery = null, reopenedByAssignment = {}, onOpenAttention = null, onOpenRewards = null, next = null,
}) {
  const phone = useStudentFrameLayout() === STUDENT_LAYOUT.PHONE;
  const hideCountdowns = supportPresentation.hideCountdowns === true;
  const [hidden, toggleHidden] = useGradesHidden(next?.student?.id);
  const nowValue = dashboard?.nowValue;
  const latePass = useStudentNextLatePass(next, nowValue, { home: true });
  const teams = useMyTeamsGrades({ studentId: next?.student?.id || student?.id || null });
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const updatesRef = useRef(null);
  useEffect(() => { if (updatesOpen) updatesRef.current?.querySelector('#mm-what-changed-heading')?.focus(); }, [updatesOpen]);

  const action = nextHomeAction(nextAction, { dashboard, hideCountdowns, reopenedLine: reopenedByAssignment?.[nextAction?.assignment?.id]?.[0]?.line || null });
  const others = otherLiveWork(dashboard, nextAction);
  const toDo = buildNextAssignments({
    dashboard, gradeCenter: next?.gradeCenter || null, gradingPeriodSettings: next?.gradingPeriodSettings || null,
    recoveryByAssignment: next?.recoveryByAssignment || {}, reopenedByAssignment, nowValue, windows: latePass.windows, hideCountdowns,
  }).tabs.find((tab) => tab.id === NEXT_TAB.TO_DO).entries;
  const week = nextHomeRows(toDo, { nowValue, most: phone ? HOME_ROWS.phone : HOME_ROWS.wide });
  const grade = nextHomeGrade({ gradeCenter: next?.gradeCenter || null, teams: teams.grades, classId: next?.student?.classId || null });
  const ways = nextHomeWays({ ways: next?.ways || [], windows: latePass.windows, hideCountdowns, nowValue });
  const path = nextHomePath(next?.weeklyPath || null, { hideCountdowns });
  const updates = whatChangedPanel ? whatChangedUpdatesLabel(whatChangedUnseenCount) : null;

  const go = (destination) => () => onNavigate?.(destination);
  const act = () => {
    if (nextAction.assignment && nextAction.opensResult) return onOpenResult?.(nextAction.assignment.id);
    if (nextAction.assignment) return onStartAssignment?.(nextAction.assignment.id, nextAction.questionIndex ?? 0);
    return onOpenMathPath?.();
  };
  const startLive = ({ assignment, state, questionIndices, records = [], kind }) => onStartAssignment?.(
    assignment.id,
    firstOpenLiveQuestionIndex({ indices: questionIndices || state?.questionIndices || [state?.questionIndex], records, section: kind }) ?? 0,
  );
  const openRecovery = (assignmentId) => {
    const opportunity = (recoveryOpportunities || []).find((entry) => entry.assignmentId === assignmentId);
    return opportunity && onOpenRecovery ? onOpenRecovery(opportunity) : onOpenResult?.(assignmentId);
  };
  const pressRow = (row) => {
    if (row.action.kind === 'continue') return onStartAssignment?.(row.assignmentId, row.continueQuestionIndex ?? undefined);
    return row.action.kind === 'recovery' ? openRecovery(row.assignmentId) : onOpenResult?.(row.assignmentId);
  };
  const pressWay = (way) => {
    if (way.kind === HOME_WAY.PRACTICE_PASS) return onOpenRewards?.();
    if (way.kind === HOME_WAY.TEST) return onStartAssignment?.(way.assignmentId, 0);
    if (way.kind === HOME_WAY.RECOVERY) return way.assignmentId ? openRecovery(way.assignmentId) : onNavigate?.(STUDENT_DESTINATION.GRADES);
    return way.assignmentId ? onOpenResult?.(way.assignmentId) : onOpenAttention?.('lateOrMissing');
  };

  const invite = liveChallengeInvite && ['invited', 'joined', 'running'].includes(liveChallengeInvite.status) && (
    <section className="svn-card svn-next svn-card--live" aria-labelledby="svn-challenge">
      <div className="svn-next__main">
        <h2 className="svn-h2" id="svn-challenge"><span aria-hidden="true">⚡ </span>{liveChallengeInvite.title || 'Live Challenge'}</h2>
        <p>{liveChallengeInvite.status === 'running' ? 'It is running now.' : 'Your teacher opened the lobby.'}{liveChallengeInvite.alias ? ` You will play as ${liveChallengeInvite.alias}.` : ''}</p>
      </div>
      <button type="button" className="svn-button svn-button--primary svn-button--big" onClick={() => onOpenLiveChallenge?.()}>{liveChallengeInvite.status === 'running' ? 'Join the challenge' : 'Enter the lobby'}</button>
    </section>
  );
  const alsoOpen = others.map((live) => (
    <section key={`${live.kind}-${live.assignment.id}`} className="svn-card svn-next svn-card--live" data-next-live={live.kind} aria-label={`${live.label}: ${live.assignment.title}`}>
      <p className="svn-next__main"><strong>{live.label}</strong><span>{live.assignment.title}</span>{!hideCountdowns && <Left endsAt={live.state?.endsAt} />}</p>
      <button type="button" className="svn-button svn-button--big" aria-label={`${live.actionLabel}: ${live.assignment.title}`} onClick={() => startLive(live)}>{live.actionLabel}</button>
    </section>
  ));
  const updatesButton = updates && (
    <button type="button" className="svn-button" data-next-updates={whatChangedUnseenCount} aria-expanded={updatesOpen} aria-controls="svn-updates" onClick={() => setUpdatesOpen(!updatesOpen)}>{updates}</button>
  );
  // Kept once opened, so marking it seen does not take it from under the reader.
  const updatesPanel = whatChangedPanel && <div id="svn-updates" ref={updatesRef} hidden={!updatesOpen}>{updatesOpen ? whatChangedPanel : null}</div>;
  const glance = onOpenAttention && (
    <Suspense fallback={null}>
      <WorkAtAGlance dashboard={dashboard} recoveryOpportunities={recoveryOpportunities} reopenedByAssignment={reopenedByAssignment} onOpen={onOpenAttention} />
    </Suspense>
  );
  const number = grade && (grade.score === null ? null : hidden ? <HiddenGradeMask dots="•••" /> : grade.score);
  // It says "estimate" wherever the number is: a phone has no room for the sentence a laptop has under it.
  const projected = grade?.projected && (
    <span className="svn-number"><span className="svn-big svn-muted">{hidden ? <HiddenGradeMask /> : grade.projected.text}</span><span className="svn-muted">Projected TEAMS · estimate</span></span>
  );
  const numbers = grade && (
    <span className="svn-numbers">
      <span className="svn-number"><span className={grade.score === null ? 'svn-big svn-big--words' : 'svn-big'} data-next-home-grade="">{number || 'No graded work yet'}</span><span className="svn-muted">MathMaster</span></span>
      {projected}
    </span>
  );
  const meter = path && <span className="svn-meter" aria-hidden="true"><span className="svn-meter__fill" style={{ width: `${Math.round((path.done / path.of) * 100)}%` }} /></span>;
  const empty = <p className="svn-empty">{toDo.length ? 'Nothing is due this week.' : 'Nothing to do right now.'}</p>;
  // A goal, when goals are on: the one place kept for it. Draws nothing until App hands it a card.
  const goal = next?.goalCard || null;

  if (phone) {
    return (
      <div className={nextSupportClass(supportPresentation)} data-student-next="home" data-docked={action?.live ? '' : undefined}>
        <h1 className="svn-sr">Home</h1>
        {invite}
        {alsoOpen}
        {grade && (
          <section className="svn-card svn-card--flush svn-glance" aria-label="My grade">
            <button type="button" className="svn-prow" onClick={go(STUDENT_DESTINATION.GRADES)}>
              <span className="svn-prow__main"><span className="svn-muted svn-glance__about">My grade{grade.about ? ` · ${grade.about}` : ''}</span>{numbers}{grade.missing && <span className="svn-warn">{grade.missing}</span>}</span>
              <Chevron />
            </button>
            <button type="button" className="svn-button" data-next-hide="" aria-label={hidden ? 'Show grade' : 'Hide grade'} onClick={toggleHidden}>{hidden ? 'Show' : 'Hide'}</button>
          </section>
        )}
        {glance}
        <section aria-labelledby="svn-due">
          <div className="svn-headrow">
            <h2 className="svn-h2" id="svn-due">Due next</h2>
            <button type="button" className="svn-button" onClick={go(STUDENT_DESTINATION.ASSIGNMENTS)}>{week.all ? `All ${week.all}` : 'All assignments'} <Arrow /></button>
          </div>
          <div className="svn-card svn-card--flush">
            {week.rows.length ? (
              <ul className="svn-list">
                {week.rows.map((row) => (
                  <li key={row.assignmentId}>
                    <button type="button" className="svn-prow" data-next-row={row.assignmentId} onClick={() => onOpenResult?.(row.assignmentId)}>
                      <span className="svn-prow__main"><span className="svn-title">{row.title}</span><NextChip chip={row.phoneChip} /></span>
                      {row.grade.kind !== 'none' && <NextGrade grade={row.grade} hidden={hidden} />}
                      <Chevron />
                    </button>
                  </li>
                ))}
              </ul>
            ) : empty}
          </div>
        </section>
        <div className="svn-card svn-card--flush">
          <ul className="svn-list">
            {(ways.count > 0 || ways.rows.length > 0) && (
              <li>
                <button type="button" className="svn-prow" data-next-home="raise" onClick={go(STUDENT_DESTINATION.GRADES)}>
                  <span className="svn-prow__main"><span className="svn-title">Raise my grade{ways.count ? ` · ${ways.count} ${ways.count === 1 ? 'way' : 'ways'}` : ''}</span><span className="svn-muted">{ways.rows.map((way) => way.title).slice(0, 2).join(' · ')}</span></span>
                  <Chevron />
                </button>
              </li>
            )}
            <li>
              <button type="button" className="svn-prow" data-next-home="path" onClick={() => onOpenMathPath?.()}>
                <span className="svn-prow__main"><span className="svn-title">My Math Path this week</span>{meter}<span className="svn-muted">{path ? [path.words, path.detail].filter(Boolean).join(' · ') : 'Open My Math Path'}</span></span>
                <Chevron />
              </button>
            </li>
            {goal && <li data-next-goal="">{goal}</li>}
          </ul>
        </div>
        {updatesButton}
        {updatesPanel}
        {classPoints && <ClassPointsCelebrations announcements={classPoints.announcements} />}
        <BuildStamp />
        {action?.live && (
          <section className="svn-dock svn-live" data-next-live-bar="" aria-label={action.live.label}>
            <p className="svn-next__main"><strong className="svn-live__title">{action.live.label}{action.live.endsAt && <> · <Left endsAt={action.live.endsAt} /></>}</strong><span className="svn-muted">{action.live.title}</span></p>
            <button type="button" className="svn-button svn-button--primary" aria-label={action.actionLabel} onClick={act}>Start</button>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className={nextSupportClass(supportPresentation)} data-student-next="home">
      <h1 className="svn-sr">Home</h1>
      <div className="svn-split svn-split--home">
        <div className="svn-column">
          {invite}
          {action && (
            <section className={`svn-card svn-next${action.live ? ' svn-card--live' : ''}`} data-next-action={action.kind} aria-labelledby="svn-do-next">
              <div className="svn-next__main">
                <p className="svn-eyebrow">Do this next</p>
                <h2 className="svn-h2" id="svn-do-next">{action.headline}</h2>
                <p>{action.detail}</p>
                {(action.facts.length > 0 || action.live?.endsAt) && <p className="svn-muted">{action.live?.endsAt && <><Left endsAt={action.live.endsAt} />{action.facts.length ? ' · ' : ''}</>}{action.facts.join(' · ')}</p>}
              </div>
              <div className="svn-buttons">
                {updatesButton}
                <button type="button" className="svn-button svn-button--primary svn-button--big" onClick={act}>{action.actionLabel}</button>
              </div>
            </section>
          )}
          {!action && updatesButton}
          {updatesPanel}
          {alsoOpen}
          <section className="svn-card svn-card--flush" aria-labelledby="svn-week">
            <div className="svn-headrow svn-headrow--card">
              <h2 className="svn-h2" id="svn-week">{week.title}</h2>
              {week.count > 0 && <span className="svn-muted">{week.rows.length < week.count ? `${week.rows.length} of ${week.count} assignments` : `${week.count} ${week.count === 1 ? 'assignment' : 'assignments'}`}</span>}
              <button type="button" className="svn-button svn-push" onClick={go(STUDENT_DESTINATION.ASSIGNMENTS)}>All assignments <Arrow /></button>
            </div>
            {week.rows.length ? (
              <table className="svn-table" aria-labelledby="svn-week">
                <thead><tr><th scope="col">Assignment</th><th scope="col">Status</th><th scope="col">Done</th><th scope="col" className="svn-num">Grade so far</th><th scope="col"><span className="svn-sr">Open</span></th></tr></thead>
                <tbody>
                  {week.rows.map((row) => (
                    <tr key={row.assignmentId} className="svn-row" data-next-row={row.assignmentId} onClick={(event) => { if (!event.target.closest('button')) onOpenResult?.(row.assignmentId); }}>
                      <th scope="row" className="svn-title">{row.title}</th>
                      <td><NextChip chip={row.phoneChip} /></td>
                      <td className="svn-muted svn-nowrap">{row.doneText}</td>
                      <td className="svn-num"><NextGrade grade={row.grade} hidden={hidden} /></td>
                      <td className="svn-actions">
                        {row.action && <button type="button" className="svn-button" aria-label={`${row.action.label}: ${row.title}`} onClick={() => pressRow(row)}>{row.action.label}</button>}
                        <button type="button" className="svn-button svn-button--open" aria-label={`Open ${row.title}`} onClick={() => onOpenResult?.(row.assignmentId)}><span aria-hidden="true">›</span></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : empty}
          </section>
        </div>
        <div className="svn-column">
          {glance}
          {grade && (
            <section className="svn-card" aria-labelledby="svn-grade">
              <div className="svn-headrow"><h2 className="svn-h2" id="svn-grade">My grade</h2><span className="svn-muted">{grade.about}</span></div>
              {numbers}
              {grade.missing && <p className="svn-warn">{grade.missing}</p>}
              {grade.projected?.disclaimer && !hidden && <p className="svn-muted">{grade.projected.disclaimer}</p>}
              <div className="svn-buttons"><button type="button" className="svn-button" onClick={go(STUDENT_DESTINATION.GRADES)}>See all grades <Arrow /></button></div>
            </section>
          )}
          {ways.rows.length > 0 && (
            <section className="svn-card" aria-labelledby="svn-raise">
              <h2 className="svn-h2" id="svn-raise">Ways to raise my grade</h2>
              <ul className="svn-list svn-ways">
                {ways.rows.map((way) => (
                  <li key={way.id}>
                    <button type="button" className="svn-way" data-next-way={way.kind} onClick={() => pressWay(way)}>
                      <NextChip chip={way.chip} /><span className="svn-prow__main"><span className="svn-title">{way.title}</span>{way.detail && <span className="svn-muted">{way.detail}</span>}</span><Chevron />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="svn-buttons"><button type="button" className="svn-button" onClick={go(STUDENT_DESTINATION.GRADES)}>Open in Grades <Arrow /></button></div>
            </section>
          )}
          <section className="svn-card" aria-labelledby="svn-path">
            <div className="svn-headrow"><h2 className="svn-h2" id="svn-path">My Math Path this week</h2>{path?.detail && <span className="svn-muted svn-push">{path.detail}</span>}</div>
            {meter}
            {path && <p>{path.words}</p>}
            <div className="svn-buttons"><button type="button" className="svn-button" onClick={() => onOpenMathPath?.()}>Open My Math Path <Arrow /></button></div>
          </section>
          {goal && <div data-next-goal="">{goal}</div>}
        </div>
      </div>
      {classPoints && <ClassPointsCelebrations announcements={classPoints.announcements} />}
      <BuildStamp />
    </div>
  );
}
