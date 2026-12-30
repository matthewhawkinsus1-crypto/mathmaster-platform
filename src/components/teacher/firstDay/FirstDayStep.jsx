/*
 * HOME, UNTIL A CLASS HAS HAD ITS FIRST LESSON: the one thing to do next
 * (platform/teacher/firstDay/firstDayModel.js). The classic Home and the new
 * teacher view draw this same card. The first words for a teacher with no class
 * are the new view's own. Drawn only inside the switch (firstDaySwitch.js).
 */
import { FIRST_DAY_STEP } from '../../../platform/teacher/firstDay/firstDayModel.js';

export default function FirstDayStep({ step, className = 'tw-card', heading: Heading = 'h3', isRootAdmin = false, onOpenAdministration = null, onOpenLibrary = null, onOpenDemo = null, attendanceFor = [], openRoom = null, onOpenRoom = null }) {
  const noClass = step === FIRST_DAY_STEP.CLASS;
  return (
    <section aria-labelledby="first-day-step" className={className} style={className === 'tw-card' ? { marginBottom: 16, padding: '14px 16px' } : undefined}>
      <Heading id="first-day-step" style={{ margin: '0 0 6px', fontSize: 'calc(17 * var(--mm-px))' }}>{noClass ? 'No classes yet' : 'Your next step: give your class its first lesson'}</Heading>
      <p style={{ margin: '0 0 10px' }}>
        {noClass
          ? 'Rosters, pacing, grades and weekly goals all belong to a class. Only an administrator can create one.'
          : 'Nothing is assigned yet, so there is nothing to watch or grade.'}
      </p>
      {noClass && !(isRootAdmin && onOpenAdministration) && <p style={{ margin: 0 }}>If you should have a class, reload this page. If it is still not here, ask your administrator to give you one.</p>}
      {noClass && isRootAdmin && onOpenAdministration && <button type="button" className="tw-btn tw-btn--primary" onClick={onOpenAdministration}>Open Administration</button>}
      {/* A new teacher waiting for a class, or somebody who teaches none (a coordinator): two places that need none. */}
      {noClass && onOpenDemo && onOpenLibrary && (
        <>
          <p style={{ margin: '14px 0 10px' }}>You do not need a class to look around: try a made-up class in Demo Experience, or see the lessons in the Library.</p>
          <div className="tw-row">
            <button type="button" className="tw-btn" onClick={onOpenDemo}>Open Demo Experience</button>
            <button type="button" className="tw-btn" onClick={onOpenLibrary}>Open the Library</button>
          </div>
        </>
      )}
      {!noClass && onOpenLibrary && <button type="button" className="tw-btn tw-btn--primary" onClick={onOpenLibrary}>Open the Library</button>}
      {/* The usual view takes attendance in the live room only: each class's own, opened and closed here. */}
      {!noClass && attendanceFor.length > 0 && (
        <div role="group" aria-label="Attendance" className="tw-row" style={{ marginTop: 14 }}>
          <span className="tw-small tw-muted">Attendance:</span>
          {attendanceFor.map(({ classId, name, period }) => (
            <button key={classId} type="button" className="tw-chip" aria-pressed={openRoom === classId} onClick={() => onOpenRoom(openRoom === classId ? null : classId)}>{name || period}</button>
          ))}
        </div>
      )}
    </section>
  );
}
