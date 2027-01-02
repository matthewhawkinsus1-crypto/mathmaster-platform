/*
 * THE REPORT CARD (TEAMS) TAB OF THE NEW GRADES (screen 10; the build's 2b).
 *
 * Its own file, fetched when the tab is first opened: the numbers beside the
 * list need none of it. It draws today's TEAMS card whole (MyTeamsGrade.jsx,
 * and My year below it): the average and when it was checked, the projected
 * number with its sentence, the next steps in their three orders, What if I
 * earn…, Lock it in, the class select and Check again.
 */
import { Suspense, lazy, useMemo } from 'react';
import MyTeamsGrade from '../MyTeamsGrade.jsx';
import { buildTeamsNextSteps } from '../../../platform/student/teamsNextStepsModel.js';
import useTeamsProgress from '../../../platform/student/useTeamsProgress.js';

const MyYear = lazy(() => import('../MyYear.jsx').catch(() => ({ default: () => null })));

export default function StudentReportCardNext({ teams, shown, gradebook, classes, onChooseClass, hidden, onAction, studentId }) {
  const nextSteps = useMemo(() => buildTeamsNextSteps(shown, { now: new Date() }), [shown]);
  const progress = useTeamsProgress({ studentId, classGrades: shown });
  return (
    <>
      <MyTeamsGrade
        gradebook={gradebook}
        classes={classes}
        onChooseClass={onChooseClass}
        hidden={hidden}
        onAction={onAction}
        onWhatIf={teams?.whatIf || null}
        onRequestSend={teams?.requestSend && gradebook ? (item) => teams.requestSend({ classId: gradebook.classId, key: item.key }) : null}
        onReload={teams?.reload || null}
        nextSteps={nextSteps}
        classGrades={shown}
        progress={progress}
        headingLevel={2}
      />
      {shown?.longGame && (
        <Suspense fallback={null}>
          <MyYear longGame={shown.longGame} studentId={studentId} hidden={hidden} headingLevel={2} />
        </Suspense>
      )}
    </>
  );
}
