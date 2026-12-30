import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { describeAuthError, teacherAdmin } from '../../auth/authService';
import { classTwin, classTwinQuestion } from '../../platform/admin/classTwin.js';
import { useToast } from '../../ui/Toast.jsx';
import { compareStudentsByName, formatStudentLabel, formatStudentName, studentIdentityIndexFor } from '../../platform/studentName';
import {
  COURSES, COURSE_LEVELS, DEFAULT_PERIODS, REMOVAL_KINDS,
  courseLabel, courseLevelLabel, describeRemovalKinds,
} from '../../../functions/shared/classModel.mjs';
import { recordAccessVerdict } from '../../platform/admin/recordAccessVerdict.js';
import MaintenanceBox from './MaintenanceBox.jsx';
import StudentControlsMigrationCard from './StudentControlsMigrationCard.jsx';
import { maintenanceAttention } from '../../platform/admin/maintenanceAttention.js';
import { accountStatusMessage } from './accountStatusMessage.js';
import DistrictSetupSteps from './DistrictSetupSteps.jsx';

// Where an administrator establishes the school: classes, who teaches them,
// what course they are, and who is in them.
//
// This screen exists because the platform previously had no way to say
// "Ms. Smith's Algebra I, third period". Everything below writes through the
// audited admin callables — the browser cannot touch the classes collection
// directly, so what is rendered here is what the server agreed to.

const card = { border: '1px solid var(--mm-border)', borderRadius: 12, padding: '20px 22px', marginBottom: 20, textAlign: 'left', background: 'var(--mm-surface)' };
const input = { minHeight: 42, padding: '0 12px', border: '1px solid var(--mm-border)', borderRadius: 8, fontSize: 'calc(15 * var(--mm-px))', minWidth: 0, boxSizing: 'border-box' };
const primary = { minHeight: 42, padding: '0 16px', border: 0, borderRadius: 9, background: '#1a73e8', color: '#fff', fontWeight: 800, cursor: 'pointer' };
const quiet = { minHeight: 38, padding: '0 13px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 700, cursor: 'pointer' };
const danger = { ...quiet, color: 'var(--mm-danger)', borderColor: 'var(--mm-error-border-soft)' };
const pill = (background, color) => ({ display: 'inline-block', padding: '3px 9px', borderRadius: 999, background, color, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em' });
const field = { fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)', display: 'block' };

const EMPTY_CLASS = { classId: '', name: '', course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: '' };

export default function ClassesAdmin() {
  // A district administrator's view (src/platform/roles/districtAdminScreens.js; off: folded away, the screen is
  // today's): their own district's classes only, to edit, archive or hand to another teacher of their district. None of
  // today's administrator's migrations, scopes or rosters, no new class and no deleting (design 2.1).
  // eslint-disable-next-line prefer-rest-params
  const districtView = globalThis.__DISTRICT_ADMIN_SCREENS__ ? arguments[0]?.mode === 'districtAdmin' : false;
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  // The staff rows as the server answered them, for "Set up your district"; null until a load has worked, and until
  // then a district administrator is told nothing is empty (roles/districtAdminScreens.js; off: folded away).
  // eslint-disable-next-line react/rules-of-hooks -- a build constant: the same on every draw
  const staffRef = globalThis.__DISTRICT_ADMIN_SCREENS__ ? useRef(null) : null;
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  // THE ANSWER IS SEEN WHERE THE PERSON IS. The box that says what happened is
  // at the top of a long page: after "Create class" it was 2,500 pixels up, and a
  // refused Delete looked like nothing at all.
  // When it is out of sight the same words also come in the corner notice; in
  // sight, nothing more is said. (SignInAccess.jsx does the same.)
  const answerRef = useRef(null);
  const { showToast } = useToast();
  const answer = error || status;
  const answerTone = error ? 'error' : 'success';
  useEffect(() => {
    const box = answerRef.current?.getBoundingClientRect();
    if (answer && box && (box.top < 0 || box.bottom > window.innerHeight)) showToast({ tone: answerTone, message: answer });
  }, [answer, answerTone, showToast]);
  const [draft, setDraft] = useState(EMPTY_CLASS);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [confirming, setConfirming] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [migration, setMigration] = useState(null);
  const [backfill, setBackfill] = useState(null);
  const [privacy, setPrivacy] = useState(null);
  const [controlsNeed, setControlsNeed] = useState('');
  const [classesLoaded, setClassesLoaded] = useState(false);
  const [readScope, setReadScope] = useState(null);
  // D10 Phase 0 (P0-3): who may open one assignment by id. Null until read;
  // a functions build without the switch answers without the field.
  const [getScope, setGetScope] = useState(null);
  const rememberScopes = (result) => {
    setReadScope(result.studentListScoped);
    setGetScope(typeof result.studentGetScoped === 'boolean' ? result.studentGetScoped : null);
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const access = await teacherAdmin.listSignInAccess();
      setClasses(access.classes || []);
      setClassesLoaded(true);
      setStudents(access.students || []);
      if (globalThis.__DISTRICT_ADMIN_SCREENS__) staffRef.current = access.teachers || [];
      setTeachers((access.teachers || []).filter((entry) => entry.active !== false).map((entry) => entry.email));
    } catch (caught) {
      setError(districtView ? 'Loading your district failed. Try again in a moment.' : describeAuthError(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const { confirm } = useToast();

  const run = async (key, action, message) => {
    setBusy(key);
    setError(null);
    setStatus(null);
    try {
      const result = await action();
      setStatus(typeof message === 'function' ? message(result) : message);
      await refresh();
      return result;
    } catch (caught) {
      setError(districtView ? `${describeAuthError(caught)} Nothing was changed.` : describeAuthError(caught));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const visibleClasses = useMemo(
    () => classes.filter((entry) => showArchived || entry.status !== 'archived'),
    [classes, showArchived],
  );

  const countsByClass = useMemo(() => {
    const counts = {};
    students.forEach((student) => {
      if (student.classId) counts[student.classId] = (counts[student.classId] || 0) + 1;
    });
    return counts;
  }, [students]);

  // Students with no class at all. An administrator has to be able to find
  // these: a student nobody put in a class gets no assignments and no course.
  const unassigned = useMemo(() => students.filter((student) => !student.classId).sort(compareStudentsByName), [students]);
  // Migration reports carry studentIds only; name each from the roster this
  // screen already holds ("Name · ID x", or "Name unavailable · ID x").
  const studentIndex = useMemo(() => studentIdentityIndexFor(students), [students]);
  const reportStudentLabel = (studentId) => formatStudentLabel(studentIndex.get(String(studentId ?? '')) || String(studentId ?? ''), { includeId: true });

  const selectedClass = classes.find((entry) => entry.classId === selectedClassId) || null;
  const roster = useMemo(
    () => students.filter((student) => student.classId === selectedClassId).sort(compareStudentsByName),
    [students, selectedClassId],
  );

  const editClass = (record) => setDraft({
    classId: record.classId,
    name: record.name || '',
    course: record.course || 'algebra1',
    courseLevel: record.courseLevel || 'standard',
    period: record.period || 'Unassigned',
    teacherOfRecord: record.teacherOfRecord || '',
  });

  const saveDraft = async () => {
    // A second class of the same name and period may be meant, so it is asked about, not refused.
    const twin = classTwin(draft, classes);
    if (twin && !(await confirm(classTwinQuestion(twin)))) return;
    await run(
      'save-class',
      async () => {
        const saved = await teacherAdmin.saveClass(draft);
        // Before the classes reload, so the next class can be typed or opened; changed since it was sent, it stays.
        setDraft((current) => (current === draft ? EMPTY_CLASS : current));
        return saved;
      },
      (saved) => `${saved.name} saved.${saved.rostersUpdated ? ` ${saved.rostersUpdated} student record${saved.rostersUpdated === 1 ? '' : 's'} moved with it.` : ''}`,
    );
  };

  const removalKinds = describeRemovalKinds();

  return (
    <div>
      {error && <div ref={answerRef} role="alert" style={{ ...card, background: 'var(--mm-error-bg)', borderColor: 'var(--mm-error-border-soft)', color: 'var(--mm-error-text)', marginBottom: 14 }}>{error}</div>}
      {/* The answer is written in both arms: a slot of its own for the steps would stay in the build when off. */}
      {districtView && globalThis.__DISTRICT_SETUP_SCREENS__ ? <>
        {status && <div ref={answerRef} role="status" style={{ ...card, background: 'var(--mm-success-bg)', borderColor: 'var(--mm-success-border)', color: 'var(--mm-success-text)', marginBottom: 14 }}>{status}</div>}
        {!loading && staffRef.current && <DistrictSetupSteps teachers={staffRef.current} classes={classes} students={students}
          // eslint-disable-next-line prefer-rest-params
          onOpenForm={arguments[0].onOpenForm} />}
      </> : status && <div ref={answerRef} role="status" style={{ ...card, background: 'var(--mm-success-bg)', borderColor: 'var(--mm-success-border)', color: 'var(--mm-success-text)', marginBottom: 14 }}>{status}</div>}

      {/* --- Create / edit a class ------------------------------------------- */}
      {(globalThis.__DISTRICT_SETUP_SCREENS__ ? false : districtView && !draft.classId) ? (
        <section style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Your district&rsquo;s classes</h3>
            <button type="button" style={{ ...quiet, opacity: 0.6, cursor: 'not-allowed' }} disabled aria-describedby="district-add-class-reason">Add a class</button>
          </div>
          <p id="district-add-class-reason" style={{ margin: '10px 0 0', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>New classes are added by the MathMaster administrator for now.</p>
        </section>
      ) : <section style={card} {...(globalThis.__DISTRICT_SETUP_SCREENS__ ? { 'data-setup-form': 'class' } : null)}>
        <h3 style={{ margin: '0 0 4px' }}>{draft.classId ? 'Edit class' : 'Create a class'}</h3>
        <p style={{ margin: '0 0 16px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
          The class decides the course and rigor its students learn under, and the teacher who sees them. Two teachers may
          each have a third-period class — the period is a schedule label, not the class's identity.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12, alignItems: 'end' }}>
          <label style={field}>CLASS NAME
            <input style={{ ...input, width: '100%', marginTop: 4 }} value={draft.name} placeholder="Algebra I — 3rd Period" onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label style={field}>COURSE
            <select style={{ ...input, width: '100%', marginTop: 4 }} value={draft.course} onChange={(event) => setDraft({ ...draft, course: event.target.value })}>
              {COURSES.map((course) => <option key={course.id} value={course.id}>{course.label}</option>)}
            </select>
          </label>
          <label style={field}>COURSE LEVEL
            <select style={{ ...input, width: '100%', marginTop: 4 }} value={draft.courseLevel} onChange={(event) => setDraft({ ...draft, courseLevel: event.target.value })}>
              {COURSE_LEVELS.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
            </select>
          </label>
          <label style={field}>PERIOD
            <select style={{ ...input, width: '100%', marginTop: 4 }} value={draft.period} onChange={(event) => setDraft({ ...draft, period: event.target.value })}>
              {DEFAULT_PERIODS.map((period) => <option key={period} value={period}>{period}</option>)}
              <option value="Unassigned">Unassigned</option>
            </select>
          </label>
          <label style={field}>TEACHER OF RECORD
            <select style={{ ...input, width: '100%', marginTop: 4 }} value={draft.teacherOfRecord} onChange={(event) => setDraft({ ...draft, teacherOfRecord: event.target.value })}>
              <option value="">No teacher yet</option>
              {teachers.map((email) => <option key={email} value={email}>{email}</option>)}
            </select>
          </label>
        </div>
        <div style={{ display: 'flex', gap: 9, marginTop: 16, flexWrap: 'wrap' }}>
          <button type="button" style={{ ...primary, opacity: busy === 'save-class' ? 0.6 : 1 }} disabled={busy === 'save-class'} onClick={saveDraft}>
            {busy === 'save-class' ? 'Saving…' : draft.classId ? 'Save changes' : 'Create class'}
          </button>
          {draft.classId && <button type="button" style={quiet} onClick={() => setDraft(EMPTY_CLASS)}>Cancel</button>}
          {(districtView ? staffRef.current && !teachers.length : !teachers.length) && <span style={{ alignSelf: 'center', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>{districtView ? (globalThis.__DISTRICT_SETUP_SCREENS__ ? 'Add a teacher under Accounts first.' : 'Ask the MathMaster administrator to hand this class to another teacher.') : 'Add a teacher under Accounts & sign-in before assigning one.'}</span>}
        </div>
      </section>}

      {/* --- The classes ------------------------------------------------------ */}
      <section style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Classes</h3>
          <div style={{ display: 'flex', gap: 9, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)', display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={showArchived} onChange={(event) => setShowArchived(event.target.checked)} />
              Show archived
            </label>
            <button type="button" style={quiet} onClick={refresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
          </div>
        </div>

        {loading && <p style={{ color: 'var(--mm-text-muted)' }}>Loading classes…</p>}
        {(districtView ? !loading && staffRef.current && visibleClasses.length === 0 : !loading && visibleClasses.length === 0) && <p style={{ color: 'var(--mm-text-muted)' }}>{districtView ? (globalThis.__DISTRICT_SETUP_SCREENS__ ? 'Your district has no classes yet. Create one above.' : 'Your district has no classes yet. The MathMaster administrator adds them.') : 'No classes yet. Create one above.'}</p>}

        <div style={{ display: 'grid', gap: 10 }}>
          {visibleClasses.map((entry) => {
            const count = countsByClass[entry.classId] || 0;
            const archived = entry.status === 'archived';
            return (
              <div key={entry.classId} style={{ padding: '13px 15px', border: `1px solid ${selectedClassId === entry.classId ? '#1a73e8' : 'var(--mm-border-soft)'}`, borderRadius: 10, background: archived ? 'var(--mm-surface-sunken)' : 'var(--mm-surface)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 'calc(16 * var(--mm-px))' }}>{entry.name}</strong>
                    <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: 3 }}>
                      {courseLabel(entry.course)} · {courseLevelLabel(entry.courseLevel)} · {entry.period} ·{' '}
                      {entry.teacherOfRecord || <span style={{ color: 'var(--mm-error-text)' }}>no teacher of record</span>} · {count} student{count === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                    {archived && <span style={pill('var(--mm-surface-control)', 'var(--mm-text)')}>Archived</span>}
                    {entry.courseLevel === 'honors' && <span style={pill('var(--mm-accent-soft)', 'var(--mm-accent-text)')}>Honors</span>}
                    {!districtView && <button type="button" style={quiet} onClick={() => setSelectedClassId(selectedClassId === entry.classId ? '' : entry.classId)}>
                      {selectedClassId === entry.classId ? 'Hide roster' : 'Manage roster'}
                    </button>}
                    <button type="button" style={quiet} onClick={() => editClass(entry)}>Edit</button>
                    {archived
                      ? <button type="button" style={quiet} disabled={busy === `status:${entry.classId}`} onClick={() => run(`status:${entry.classId}`, () => teacherAdmin.setClassStatus(entry.classId, 'restore'), `${entry.name} restored.`)}>Restore</button>
                      : <button type="button" style={quiet} disabled={busy === `status:${entry.classId}`} onClick={() => run(`status:${entry.classId}`, () => teacherAdmin.setClassStatus(entry.classId, 'archive'), `${entry.name} archived. Its roster and history are kept.`)}>Archive</button>}
                    {!districtView && <button type="button" style={danger} disabled={busy === `status:${entry.classId}`} onClick={() => run(`status:${entry.classId}`, () => teacherAdmin.setClassStatus(entry.classId, 'delete'), `${entry.name} deleted.`)}>Delete</button>}
                  </div>
                </div>

                {selectedClassId === entry.classId && (
                  <div style={{ marginTop: 14, paddingTop: 13, borderTop: '1px solid var(--mm-border-soft)' }}>
                    <h4 style={{ margin: '0 0 9px', fontSize: 'calc(14 * var(--mm-px))' }}>Roster · {entry.name}</h4>
                    {roster.length === 0 && <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>No students in this class yet. Add one from the unassigned list below, or move one from another class.</p>}
                    <div style={{ display: 'grid', gap: 7 }}>
                      {roster.map((student) => (
                        <StudentRow
                          key={student.studentId}
                          student={student}
                          classes={visibleClasses}
                          busy={busy}
                          removalKinds={removalKinds}
                          confirming={confirming}
                          setConfirming={setConfirming}
                          onMove={(classId) => run(`move:${student.studentId}`, () => teacherAdmin.setStudentClass({ studentId: student.studentId, classId }), (result) => `${formatStudentLabel(student, { includeId: true })} is now in ${classes.find((c) => c.classId === result.classId)?.name || 'no class'}.`)}
                          onRemove={() => run(`move:${student.studentId}`, () => teacherAdmin.setStudentClass({ studentId: student.studentId, classId: '' }), `${formatStudentLabel(student, { includeId: true })} was removed from ${entry.name}. The account and all of its work are untouched.`)}
                          onSetActive={(active) => run(`status:${student.studentId}`, () => teacherAdmin.setStudentAccountStatus({ studentId: student.studentId, active }), (result) => accountStatusMessage(formatStudentLabel(student, { includeId: true }), active, result))}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* --- Students nobody has placed --------------------------------------- */}
      {!districtView && <section style={card}>
        <h3 style={{ margin: '0 0 4px' }}>Students without a class{unassigned.length ? ` (${unassigned.length})` : ''}</h3>
        <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
          A student with no class receives no assignments and has no course, so My Math Path cannot tell whether they are an
          Algebra I or Algebra II learner. These need resolving.
        </p>
        {unassigned.length === 0 && <p style={{ color: 'var(--mm-success-text)', fontWeight: 700 }}>Every student is in a class.</p>}
        <div style={{ display: 'grid', gap: 7 }}>
          {unassigned.map((student) => (
            <StudentRow
              key={student.studentId}
              student={student}
              classes={visibleClasses.filter((entry) => entry.status !== 'archived')}
              busy={busy}
              removalKinds={removalKinds}
              confirming={confirming}
              setConfirming={setConfirming}
              onMove={(classId) => run(`move:${student.studentId}`, () => teacherAdmin.setStudentClass({ studentId: student.studentId, classId }), (result) => `${formatStudentLabel(student, { includeId: true })} added to ${classes.find((c) => c.classId === result.classId)?.name || 'a class'}.`)}
              onRemove={null}
              onSetActive={(active) => run(`status:${student.studentId}`, () => teacherAdmin.setStudentAccountStatus({ studentId: student.studentId, active }), (result) => accountStatusMessage(formatStudentLabel(student, { includeId: true }), active, result))}
            />
          ))}
        </div>
      </section>}

      {/* What each removal actually costs, stated once rather than in a dialog
          nobody reads. */}
      {!districtView && <section style={{ ...card, background: 'var(--mm-surface-sunken)' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 'calc(15 * var(--mm-px))' }}>What each removal means</h3>
        <div style={{ display: 'grid', gap: 9 }}>
          {removalKinds.map((kind) => (
            <div key={kind.id} style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <strong style={{ minWidth: 150 }}>{kind.label}</strong>
              <span style={{ color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', flex: '1 1 320px', lineHeight: 1.5 }}>{kind.summary}</span>
              {kind.destroysHistory
                ? <span style={pill('var(--mm-error-bg)', 'var(--mm-error-text)')}>Cannot be undone</span>
                : <span style={pill('var(--mm-success-bg)', 'var(--mm-success-text)')}>Reversible</span>}
            </div>
          ))}
        </div>
        <p style={{ margin: '12px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
          Permanent deletion lives with the student account under Accounts &amp; sign-in, and asks for the student ID to be typed.
        </p>
      </section>}

      {/* One-off checks and repairs, below the work an administrator comes for, in one closed box. */}
      {!districtView && <MaintenanceBox attention={maintenanceAttention({ classesLoaded, classCount: classes.length, migration, backfill, privacy, controls: controlsNeed })}>
      {/* The migration is the deployment gate for the scoped security rule, so
          it reports rather than just runs, and it can be re-run safely. */}
      <section style={{ ...card, background: migration?.readyForScopedRule ? 'var(--mm-success-bg)' : 'var(--mm-warning-bg)', borderColor: migration?.readyForScopedRule ? 'var(--mm-success-border)' : '#f9ab00' }}>
        <h3 style={{ margin: 0, color: migration?.readyForScopedRule ? 'var(--mm-success-text)' : 'var(--mm-warning-text)' }}>
          {classes.length === 0 ? 'No classes exist yet' : 'Roster migration check'}
        </h3>
        <p style={{ margin: '8px 0 14px', color: migration?.readyForScopedRule ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', lineHeight: 1.55 }}>
          MathMaster previously organised students by period alone. This creates one class per existing period and places
          every student who already has a period, then reports anything it could not resolve. It is safe to run again —
          a second run over a migrated database changes nothing.
        </p>
        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          <button type="button" style={quiet} disabled={busy === 'migrate-dry'} onClick={() => run(
            'migrate-dry',
            async () => { const result = await teacherAdmin.migrateClassesFromPeriods(true); setMigration(result); return result; },
            (result) => `Checked ${result.studentsScanned} student records. Nothing was written.`,
          )}>
            {busy === 'migrate-dry' ? 'Checking…' : 'Check without changing anything'}
          </button>
          <button type="button" style={primary} disabled={busy === 'migrate'} onClick={() => run(
            'migrate',
            async () => { const result = await teacherAdmin.migrateClassesFromPeriods(false); setMigration(result); return result; },
            (result) => `${result.classesCreated} classes created · ${result.studentsAssigned} student records updated.`,
          )}>
            {busy === 'migrate' ? 'Working…' : 'Run migration'}
          </button>
        </div>

        {migration && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(0,0,0,.12)' }}>
            <table style={{ borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
              <tbody>
                {[
                  ['Students scanned', migration.studentsScanned],
                  ['Active students', migration.activeStudentsScanned],
                  ['Classes created', migration.classesCreated],
                  ['Student records updated', migration.studentsAssigned],
                  ['Unresolved', migration.unresolvedStudents?.length || 0],
                  ['Conflicts', migration.conflicts?.length || 0],
                  ['Active students with no teacher', migration.activeStudentsMissingTeacherAfterMigration?.length || 0],
                ].map(([label, value]) => (
                  <tr key={label}>
                    <td style={{ padding: '3px 16px 3px 0', color: 'var(--mm-text)' }}>{label}</td>
                    <td style={{ padding: '3px 0', fontWeight: 900 }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* The one sentence the deployment decision hangs on. */}
            <p style={{ margin: '12px 0 0', fontWeight: 900, color: migration.readyForScopedRule ? 'var(--mm-success-text)' : 'var(--mm-error-text)', lineHeight: 1.5 }}>
              {migration.readyForScopedRule
                ? 'Every active student has a teacher of record. The scoped grades security rule is safe to deploy.'
                : 'Do NOT deploy the scoped grades rule yet — these students would become invisible to every teacher:'}
            </p>
            {!migration.readyForScopedRule && (
              <ul style={{ margin: '8px 0 0', color: 'var(--mm-error-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.6 }}>
                {(migration.activeStudentsMissingTeacherAfterMigration || []).slice(0, 25).map((studentId) => (
                  <li key={studentId}>
                    {reportStudentLabel(studentId)} — {(migration.unresolvedStudents || []).find((entry) => entry.studentId === studentId)?.reason?.replace(/_/g, ' ') || 'no teacher of record'}
                  </li>
                ))}
                {(migration.activeStudentsMissingTeacherAfterMigration || []).length > 25 && <li>…and more.</li>}
              </ul>
            )}
            {(migration.conflicts || []).length > 0 && (
              <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800, color: 'var(--mm-warning-text)' }}>{migration.conflicts.length} conflicting record{migration.conflicts.length === 1 ? '' : 's'}</summary>
                <ul style={{ margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.6, color: 'var(--mm-text)' }}>
                  {migration.conflicts.slice(0, 25).map((conflict, index) => (
                    <li key={`${conflict.studentId}-${index}`}>{reportStudentLabel(conflict.studentId)} — {conflict.reason.replace(/_/g, ' ')}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </section>

      {/* The second gate. A student's history goes dark under the scoped child
          rules unless every existing record carries its authorization context. */}
      <section style={{ ...card, background: backfill?.readyForScopedChildRules ? 'var(--mm-success-bg)' : 'var(--mm-warning-bg)', borderColor: backfill?.readyForScopedChildRules ? 'var(--mm-success-border)' : '#f9ab00' }}>
        <h3 style={{ margin: 0, color: backfill?.readyForScopedChildRules ? 'var(--mm-success-text)' : 'var(--mm-warning-text)' }}>Evidence &amp; mastery access</h3>
        <p style={{ margin: '8px 0 14px', color: backfill?.readyForScopedChildRules ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', lineHeight: 1.55 }}>
          Every piece of evidence, every mastery profile and every scratchpad records who may open it. Records written
          before that existed carry nothing, so no teacher could open them. Run this after the roster migration and before
          deploying the scoped rules. Safe to run again.
        </p>
        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          <button type="button" style={quiet} disabled={busy === 'backfill-dry'} onClick={() => run(
            'backfill-dry',
            async () => { const result = await teacherAdmin.backfillRecordAuthorization(true); setBackfill(result); return result; },
            (result) => `${result.recordsScanned} records checked · ${result.recordsUpdated} would be updated. Nothing was written.`,
          )}>
            {busy === 'backfill-dry' ? 'Checking…' : 'Check without changing anything'}
          </button>
          <button type="button" style={primary} disabled={busy === 'backfill'} onClick={() => run(
            'backfill',
            async () => { const result = await teacherAdmin.backfillRecordAuthorization(false); setBackfill(result); return result; },
            (result) => `${result.recordsUpdated} of ${result.recordsScanned} records updated.`,
          )}>
            {busy === 'backfill' ? 'Working…' : 'Backfill record access'}
          </button>
        </div>
        {backfill && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.12)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.7 }}>
            <div>Students scanned: <strong>{backfill.studentsScanned}</strong></div>
            <div>Records scanned: <strong>{backfill.recordsScanned}</strong></div>
            <div>Records {backfill.dryRun ? 'that need updating' : 'updated'}: <strong>{backfill.recordsUpdated}</strong></div>
            <div>Active students whose class has no teacher: <strong>{backfill.studentsWithNoTeacher?.length || 0}</strong></div>
            <p style={{ margin: '10px 0 0', fontWeight: 900, color: backfill.readyForScopedChildRules ? 'var(--mm-success-text)' : 'var(--mm-error-text)' }}>
              {recordAccessVerdict(backfill)}
            </p>
          </div>
        )}
      </section>

      {/* Student privacy on shared assignments (PR #407 deep dive F-PRIV-1).
          Two steps, both reversible: move extension details off the shared
          documents, then — once this release has been live for a school day —
          let a student's device list only its own class's assignments. */}
      <section style={{ ...card, background: privacy?.sharedDocumentsClean ? 'var(--mm-success-bg)' : 'var(--mm-warning-bg)', borderColor: privacy?.sharedDocumentsClean ? 'var(--mm-success-border)' : '#f9ab00' }}>
        <h3 style={{ margin: 0, color: privacy?.sharedDocumentsClean ? 'var(--mm-success-text)' : 'var(--mm-warning-text)' }}>Student privacy on assignments</h3>
        <p style={{ margin: '8px 0 14px', color: privacy?.sharedDocumentsClean ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', lineHeight: 1.55 }}>
          Every student can read an assignment. Attendance extensions granted before this release also stored the student&apos;s
          absence dates and the granting teacher there. This moves those details into each student&apos;s private record
          (their teacher can still see them in the case review) and leaves only the deadline on the assignment. Nothing is
          deleted, and it is safe to run again.
        </p>
        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          <button type="button" style={quiet} disabled={busy === 'privacy-dry'} onClick={() => run(
            'privacy-dry',
            async () => { const result = await teacherAdmin.migrateAssignmentPrivacy(true); setPrivacy(result); setReadScope(result.studentListScoped); return result; },
            (result) => `${result.assignmentsScanned} assignments checked · ${result.extensionsMinimized} extensions would move. Nothing was written.`,
          )}>
            {busy === 'privacy-dry' ? 'Checking…' : 'Check without changing anything'}
          </button>
          <button type="button" style={primary} disabled={busy === 'privacy'} onClick={() => run(
            'privacy',
            async () => { const result = await teacherAdmin.migrateAssignmentPrivacy(false); setPrivacy(result); setReadScope(result.studentListScoped); return result; },
            (result) => `${result.extensionsMinimized} extensions moved · ${result.grantRecordsCreated} private records created.`,
          )}>
            {busy === 'privacy' ? 'Working…' : 'Move extension details'}
          </button>
        </div>
        {privacy && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.12)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.7 }}>
            <div>Assignments scanned: <strong>{privacy.assignmentsScanned}</strong></div>
            <div>Extensions {privacy.dryRun ? 'to move' : 'moved'}: <strong>{privacy.extensionsMinimized}</strong></div>
            <div>Already private: <strong>{privacy.extensionsAlreadyMinimal}</strong></div>
            <div>Could not finish: <strong>{privacy.failures?.length || 0}</strong></div>
            {(privacy.failures || []).length > 0 && (
              <ul style={{ margin: '6px 0 0', color: 'var(--mm-error-text)' }}>
                {privacy.failures.slice(0, 10).map((failure) => <li key={failure.assignmentId}>{failure.assignmentId} — {failure.reason}</li>)}
              </ul>
            )}
          </div>
        )}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.12)' }}>
          <p style={{ margin: '0 0 10px', color: 'var(--mm-text)', lineHeight: 1.55 }}>
            <strong>Class-scoped assignment lists</strong> — {readScope === true ? 'on' : readScope === false ? 'off' : 'not checked yet'}.
            When on, a student&apos;s device may list only its own class&apos;s assignments. Turn it on after this release has
            been live for a full school day (older open tabs still list every assignment); turning it off again needs no deploy
            (turn off class-scoped opening, below, first).
          </p>
          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            <button type="button" style={quiet} disabled={busy === 'scope-read'} onClick={() => run(
              'scope-read',
              async () => { const result = await teacherAdmin.setAssignmentReadScope(); rememberScopes(result); return result; },
              (result) => `Class-scoped assignment lists are ${result.studentListScoped ? 'on' : 'off'}.`,
            )}>
              {busy === 'scope-read' ? 'Checking…' : 'Check'}
            </button>
            <button type="button" style={readScope ? danger : primary} disabled={busy === 'scope-set'} onClick={() => run(
              'scope-set',
              async () => { const result = await teacherAdmin.setAssignmentReadScope(!readScope); rememberScopes(result); return result; },
              (result) => `Class-scoped assignment lists are now ${result.studentListScoped ? 'on' : 'off'}.`,
            )}>
              {busy === 'scope-set' ? 'Saving…' : readScope ? 'Turn off' : 'Turn on'}
            </button>
          </div>
        </div>
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.12)' }}>
          <p style={{ margin: '0 0 10px', color: 'var(--mm-text)', lineHeight: 1.55 }}>
            <strong>Class-scoped opening of an assignment</strong> — {getScope === true ? 'on' : getScope === false ? 'off' : 'not checked yet'}.
            When on, a student may open an assignment only if it is their class&apos;s, or they already have work on it (or were
            added to that Test). Teachers are not affected. Turn it on only after class-scoped lists have been on for a school day;
            it cannot be turned on while they are off. Turning it off again needs no deploy.
          </p>
          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            <button type="button" style={getScope ? danger : primary} disabled={busy === 'get-scope-set' || (!getScope && readScope !== true)} onClick={() => run(
              'get-scope-set',
              async () => { const result = await teacherAdmin.setAssignmentGetScope(!getScope); rememberScopes(result); return result; },
              (result) => `Class-scoped opening of an assignment is now ${result.studentGetScoped ? 'on' : 'off'}.`,
            )}>
              {busy === 'get-scope-set' ? 'Saving…' : getScope ? 'Turn off' : 'Turn on'}
            </button>
          </div>
        </div>
      </section>

      {/* Students' own assignment controls — the staged move, from the
          backfill to retiring and stripping the shared copy, with restore
          (docs/architecture/student-assignment-overrides.md §11). */}
      <StudentControlsMigrationCard onAttention={setControlsNeed} />
      </MaintenanceBox>}
    </div>
  );
}

function StudentRow({ student, classes, busy, onMove, onRemove, onSetActive, confirming, setConfirming }) {
  const moving = busy === `move:${student.studentId}`;
  const changing = busy === `status:${student.studentId}`;
  const disabled = student.status === 'disabled';
  const confirmKey = `deactivate:${student.studentId}`;
  return (
    <div data-student-row={student.studentId} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', padding: '10px 12px', border: '1px solid var(--mm-border-soft)', borderRadius: 9, background: disabled ? 'var(--mm-surface-sunken)' : 'var(--mm-surface)' }}>
      <div style={{ minWidth: 0 }}>
        <strong>{formatStudentName(student)}</strong><span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}> · ID {student.studentId}</span>
        {disabled && <span style={{ ...pill('var(--mm-surface-control)', 'var(--mm-text)'), marginLeft: 8 }}>Deactivated</span>}
        <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', marginTop: 2 }}>{student.classPeriod}{student.assignedTeacherEmail ? ` · ${student.assignedTeacherEmail}` : ''}</div>
      </div>
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ ...field, fontSize: 'calc(10 * var(--mm-px))' }}>MOVE TO
          <select
            style={{ ...input, minHeight: 34, fontSize: 'calc(12 * var(--mm-px))', marginTop: 3, display: 'block', minWidth: 190 }}
            value={student.classId || ''}
            disabled={moving}
            onChange={(event) => event.target.value && onMove(event.target.value)}
          >
            <option value="">Choose a class…</option>
            {classes.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name}</option>)}
          </select>
        </label>
        {onRemove && <button type="button" style={{ ...quiet, minHeight: 34 }} disabled={moving} onClick={onRemove}>Remove from class</button>}
        {/* Deactivation is reversible, but it does stop a child signing in, so
            it asks once rather than firing on a single stray click. */}
        {disabled ? (
          <button type="button" style={{ ...quiet, minHeight: 34, color: 'var(--mm-success-text)' }} disabled={changing} onClick={() => onSetActive(true)}>Reactivate</button>
        ) : confirming === confirmKey ? (
          <>
            <button type="button" style={{ ...danger, minHeight: 34 }} disabled={changing} onClick={() => { setConfirming(null); onSetActive(false); }}>Confirm deactivate</button>
            <button type="button" style={{ ...quiet, minHeight: 34 }} onClick={() => setConfirming(null)}>Cancel</button>
          </>
        ) : (
          <button type="button" style={{ ...quiet, minHeight: 34 }} disabled={changing} onClick={() => setConfirming(confirmKey)}>Deactivate</button>
        )}
      </div>
    </div>
  );
}

export { REMOVAL_KINDS };
