import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { describeAuthError, teacherAdmin } from './auth/authService';
import { validateStudentNameInput } from '../functions/shared/studentIdentity.mjs';
import {
  compareStudentsByName,
  formatStudentLabel,
  formatStudentName,
  hasStudentName,
  studentNameParts,
  studentSearchText,
} from './platform/studentName';
import {
  DISTRICT_ID_STATUS,
  describeStudentDistrictId,
  districtIdSavedMessage,
  studentIdDraftProblem,
} from './platform/teacher/studentDistrictIdModel.js';
import DistrictIdEditor from './components/teacher/DistrictIdEditor.jsx';
import { checkNewStudentAccount } from './platform/admin/newStudentAccountInput.js';
import { PASTED_LIST_ROSTERING } from './platform/admin/pastedRosterSwitch.js';
import { wordsLeftInTheLog } from './platform/admin/deletionWords.js';
import { lacksClassroom } from './platform/rewards/practicePassWords.js';
import Dialog from './ui/Dialog.jsx';
import { useToast } from './ui/Toast.jsx';

// Root administrator only, and rarely: loaded when it is opened.
const CombineAccountsDialog = lazy(() => import('./components/admin/CombineAccountsDialog.jsx'));
// Opened after codes are made: while set-up codes are on, by the administrator's switch.
const SetupCodeSheet = lazy(() => import('./components/teacher/SetupCodeSheet.jsx'));
// "Paste a list": declared only while PASTED_LIST_ROSTERING is on, so with the
// switch off the build drops it and emits no chunk for it; loaded when opened.
const PastedRosterDialog = PASTED_LIST_ROSTERING ? lazy(() => import('./components/admin/PastedRosterDialog.jsx')) : null;

const card = {
  border: '1px solid var(--mm-border)',
  borderRadius: '12px',
  padding: '20px 22px',
  marginBottom: '20px',
  textAlign: 'left',
  background: 'var(--mm-surface)',
};

const primaryButton = {
  minHeight: '42px',
  padding: '0 16px',
  border: 0,
  borderRadius: '9px',
  background: '#1a73e8',
  color: '#fff',
  fontWeight: 800,
  cursor: 'pointer',
};

const quietButton = {
  minHeight: '38px',
  padding: '0 13px',
  border: '1px solid var(--mm-border)',
  borderRadius: '8px',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text)',
  fontWeight: 700,
  cursor: 'pointer',
};

const inputStyle = {
  minHeight: '42px',
  padding: '0 12px',
  border: '1px solid var(--mm-border)',
  borderRadius: '8px',
  fontSize: 'calc(15 * var(--mm-px))',
  minWidth: 0,
};

const pill = (background, color) => ({
  display: 'inline-block',
  padding: '3px 9px',
  borderRadius: '999px',
  background,
  color,
  fontSize: 'calc(11 * var(--mm-px))',
  fontWeight: 900,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
});

const day = (value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
/** When the student's PIN and Google account were set. */
const signInSetWords = (student) => [
  student.pinSetAt && `PIN set ${day(student.pinSetAt)}`,
  student.setupCode && `Set-up code given ${day(student.setupCode.madeAt)}, good until ${day(student.setupCode.expiresAt)}`,
  student.googleLinkedAt && `Google account linked ${day(student.googleLinkedAt)}`,
].filter(Boolean).join(' · ');

/**
 * Everything a teacher needs to get a class signed in, in one tab.
 *
 * Class join codes are the only thing standing between a student and their
 * account on day one, and a forgotten PIN is the single most common support
 * request, so both are one click away here.
 */
// A student with no usable name on file. listSignInAccess reports it as
// nameMissing; an older server row without that flag is resolved here.
const isNameMissing = (student) => student?.nameMissing === true || !hasStudentName(student);

export default function SignInAccess({ signedInEmail, mode = 'teacher', onStudentIdentityChanged = null }) {
  // A district administrator's Accounts tab (src/platform/roles/districtAdminScreens.js; off: folded away, the screen is
  // today's): all their district's students, their district's teachers and their district's audit lines (design 2.2).
  // Every change is the server's, which refuses another district's record.
  const districtView = globalThis.__DISTRICT_ADMIN_SCREENS__ ? mode === 'districtAdmin' : false;
  const [access, setAccess] = useState({ students: [], classes: [], teachers: [], bootstrapTeachers: [], authority: {} });
  const [codes, setCodes] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  // THE ANSWER IS SEEN WHERE THE PERSON IS. The box that says what happened is
  // at the top of a long page: after "Reset PIN" or a teacher's grant it was hundreds of
  // pixels up.
  // When it is out of sight the same words also come in the corner notice; in
  // sight, nothing more is said. (ClassesAdmin.jsx does the same.)
  const answerRef = useRef(null);
  const { showToast } = useToast();
  const answer = error || status;
  const answerTone = error ? 'error' : 'success';
  useEffect(() => {
    const box = answerRef.current?.getBoundingClientRect();
    if (answer && box && (box.top < 0 || box.bottom > window.innerHeight)) showToast({ tone: answerTone, message: answer });
  }, [answer, answerTone, showToast]);
  const [pendingAction, setPendingAction] = useState(null);
  const [search, setSearch] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [newStudent, setNewStudent] = useState({ studentId: '', firstName: '', lastName: '', classId: '' });
  const [assignmentDrafts, setAssignmentDrafts] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  // The student whose "More…" is open: the way to a permanent deletion is behind it, not among the everyday buttons.
  const [moreFor, setMoreFor] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  // The one row whose name is being added or corrected: { studentId, firstName, lastName, error }.
  const [nameEditor, setNameEditor] = useState(null);
  // The one row whose district ID is being added or corrected: { studentId, error }.
  const [districtEditor, setDistrictEditor] = useState(null);
  // The student whose two accounts are being combined (the account they use).
  const [combineTarget, setCombineTarget] = useState(null);
  // The set-up codes just made, open to print; and the classes left out of the next sheet.
  const [madeCodes, setMadeCodes] = useState(null);
  const [leftOut, setLeftOut] = useState([]);
  const [alsoGoogle, setAlsoGoogle] = useState(false);
  // "Paste a list" is open (PASTED_LIST_ROSTERING).
  const [pastedRosterOpen, setPastedRosterOpen] = useState(false);
  // "Set up your district" sent the person to one of the two forms here: once, when the lists above it have been drawn
  // (roles/districtSetupScreens.js; off: folded away).
  if (globalThis.__DISTRICT_SETUP_SCREENS__) {
    // eslint-disable-next-line react/rules-of-hooks, prefer-rest-params -- a build constant: the same on every draw
    useEffect(() => { if (!loading) arguments[0].openSetupForm?.(); }, [loading]);
  }

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [accessResult, codeResult] = await Promise.all([
        teacherAdmin.listSignInAccess(),
        teacherAdmin.listClassJoinCodes(),
      ]);
      setAccess({
        students: accessResult.students || [],
        classes: accessResult.classes || [],
        teachers: accessResult.teachers || [],
        bootstrapTeachers: accessResult.bootstrapTeachers || [],
        authority: accessResult.authority || {},
        setupCodesOn: accessResult.setupCodesOn === true,
        // A district administrator is told a list is empty only once it was read (off: folded away).
        ...(districtView ? { loaded: true } : null),
      });
      setCodes(codeResult.codes || []);
      if (districtView || (mode === 'admin' && accessResult.authority?.isRootAdmin === true)) {
        const audit = await teacherAdmin.listAdminAuditLog(40);
        setAuditEvents(audit.events || []);
        if (districtView) setAccess((current) => ({ ...current, auditLoaded: true }));
      } else {
        setAuditEvents([]);
      }
    } catch (caught) {
      setError(districtView ? 'Loading your district failed. Try again in a moment.' : describeAuthError(caught));
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /** Runs one admin call with a shared busy key, message and refresh. */
  const runAction = async (key, action, successMessage) => {
    setPendingAction(key);
    setError(null);
    setStatus(null);
    try {
      const result = await action();
      setStatus(typeof successMessage === 'function' ? successMessage(result) : successMessage);
      await refresh();
      return result;
    } catch (caught) {
      setError(districtView ? `${describeAuthError(caught)} Nothing was changed.` : describeAuthError(caught));
      return null;
    } finally {
      setPendingAction(null);
    }
  };

  const codeByClassId = useMemo(() => {
    const map = {};
    codes.forEach((entry) => {
      if (entry.classId) map[entry.classId] = entry.code;
    });
    return map;
  }, [codes]);

  const filteredStudents = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const matches = needle
      ? access.students.filter((student) => studentSearchText(student).includes(needle))
      : access.students;
    return matches.slice().sort(compareStudentsByName);
  }, [access.students, search]);

  const needingSetup = access.students.filter((student) => !student.hasPasscode).length;
  const namelessCount = useMemo(() => access.students.filter(isNameMissing).length, [access.students]);
  // Students whose grades cannot be exported: no usable district ID on file.
  const noDistrictIdCount = useMemo(
    () => access.students.filter((student) => !describeStudentDistrictId(student).exportable).length,
    [access.students],
  );
  const isRootAdmin = access.authority?.isRootAdmin === true;
  const adminMode = mode === 'admin';
  const setupCodesOn = access.setupCodesOn === true;
  // Who may create a student here: the single form's condition, and "Paste a
  // list" uses this same one (it follows whoever the server's gate admits).
  const canCreateStudents = globalThis.__DISTRICT_SETUP_SCREENS__ ? districtView || (adminMode && isRootAdmin) : adminMode && isRootAdmin;
  const newStudentCheck = checkNewStudentAccount(newStudent);
  const newStudentIdProblem = studentIdDraftProblem(newStudent.studentId);
  const activeClasses = useMemo(
    () => access.classes
      .filter((entry) => entry.status !== 'archived')
      .slice()
      .sort((a, b) => String(a.period || '').localeCompare(String(b.period || ''), undefined, { numeric: true })
        || String(a.name || '').localeCompare(String(b.name || ''))),
    [access.classes],
  );

  const confirmPermanentDeletion = async () => {
    if (!deleteTarget || !isRootAdmin) return;
    const studentId = deleteTarget.studentId;
    await runAction(
      `delete:${studentId}`,
      async () => {
        const deleted = await teacherAdmin.permanentlyDeleteStudent(studentId, deleteConfirmation);
        // Before the list reloads: a window opened for another student meanwhile stays, with what is typed in it.
        setDeleteTarget((current) => (current === deleteTarget ? null : current));
        setDeleteConfirmation((current) => (current === deleteConfirmation ? '' : current));
        return deleted;
      },
      (deleted) => `${formatStudentLabel(deleteTarget, { includeId: true })} and their MathMaster data were permanently deleted.${wordsLeftInTheLog(deleted, studentId)}`,
    );
  };

  const openNameEditor = (student) => {
    const parts = studentNameParts(student);
    setNameEditor({ studentId: student.studentId, firstName: parts.firstName, lastName: parts.lastName, error: '' });
  };

  /**
   * Add or correct a student's name through the server (setStudentName), then
   * reload this screen's roster and tell the app, so every teacher screen that
   * names this student by studentId shows the new name without a full reload.
   */
  const saveStudentName = async (event) => {
    event.preventDefault();
    if (!nameEditor) return;
    const { studentId } = nameEditor;
    const target = access.students.find((entry) => entry.studentId === studentId) || { studentId };
    const checked = validateStudentNameInput(
      { firstName: nameEditor.firstName, lastName: nameEditor.lastName },
      { studentId, sisStudentId: target.sisStudentId || '' },
    );
    if (!checked.ok) {
      setNameEditor((current) => (current ? { ...current, error: checked.error } : current));
      return;
    }
    setPendingAction(`name:${studentId}`);
    setError(null);
    setStatus(null);
    try {
      const saved = await teacherAdmin.setStudentName({ studentId, firstName: checked.firstName, lastName: checked.lastName });
      setNameEditor(null);
      setStatus(`Name saved: ${formatStudentLabel({ studentId, ...saved }, { includeId: true })}.`);
      await refresh();
      onStudentIdentityChanged?.();
    } catch (caught) {
      setNameEditor((current) => (current?.studentId === studentId ? { ...current, error: describeAuthError(caught) } : current));
    } finally {
      setPendingAction(null);
    }
  };

  /**
   * Add or correct a student's district ID through the server
   * (setStudentSisId) — the only number grade exports use. The MathMaster
   * account ID, the student's work and how they sign in do not change. Then
   * reload this screen's roster and tell the app, exactly as a name change
   * does, so every screen holding this student shows the new district ID.
   */
  const saveStudentDistrictId = async (student, districtId) => {
    const { studentId } = student;
    setPendingAction(`district:${studentId}`);
    setError(null);
    setStatus(null);
    setDistrictEditor((current) => (current?.studentId === studentId ? { ...current, error: '' } : current));
    try {
      const saved = await teacherAdmin.setStudentSisId({ studentId, sisStudentId: districtId });
      setDistrictEditor(null);
      setStatus(districtIdSavedMessage({
        studentName: formatStudentLabel(student, { includeId: true }),
        previousDistrictId: saved.previousSisStudentId,
        districtId: saved.sisStudentId || districtId,
      }));
      await refresh();
      onStudentIdentityChanged?.();
    } catch (caught) {
      setDistrictEditor((current) => (current?.studentId === studentId ? { ...current, error: describeAuthError(caught) } : current));
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div style={{ textAlign: 'left' }}>
      <h2 style={{ marginTop: 0 }}>{districtView ? 'Your district\u2019s accounts' : adminMode ? 'Administration' : typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new' ? 'Accounts' : 'Student Access'}</h2>
      <p style={{ color: 'var(--mm-text-muted)', maxWidth: '80ch', lineHeight: 1.6 }}>
        {districtView
          ? 'Your district\u2019s students, whoever teaches them, and your district\u2019s teachers. You can change people of your own district only.'
          : adminMode
          ? 'Give teachers access, look after student accounts, permanently delete a student’s records, and see who changed what.'
          : 'Students sign in with a school Google account, or with their MathMaster ID and a PIN they choose once using the code you give them.'}
      </p>
      <p style={{ color: 'var(--mm-text-muted)', maxWidth: '80ch', lineHeight: 1.6, marginTop: 0 }}>
        Each student has a <strong>MathMaster ID</strong> — they sign in with it, and all of their work stays attached to it — and a{' '}
        <strong>district ID</strong>, the only number grade exports use. They are usually the same. If a district ID is wrong,
        use <em>Edit district ID</em> on the student&apos;s row: it changes only the number grade exports use.
      </p>

      {adminMode && !loading && !isRootAdmin && <div role="alert" style={{ ...card, background: 'var(--mm-warning-soft)', borderColor: '#f9ab00', color: 'var(--mm-warning-text)' }}><strong>Administration is visible, but server authorization is not active yet.</strong> The signed-in session does not currently carry the root-admin claim. Deploy the matching Functions build, then sign out and back in so the token refreshes. No privileged action is enabled until the server confirms root authority.</div>}

      {error && (
        <div ref={answerRef} role="alert" style={{ ...card, background: 'var(--mm-error-bg)', borderColor: '#d93025', color: 'var(--mm-error-text)' }}>
          <strong>Could not complete that.</strong> {error}
        </div>
      )}
      {status && !error && (
        <div ref={answerRef} role="status" style={{ ...card, background: 'var(--mm-success-bg)', borderColor: '#137333', color: 'var(--mm-success-text)' }}>
          {status}
        </div>
      )}

      {canCreateStudents && <section {...(globalThis.__DISTRICT_SETUP_SCREENS__ ? { 'data-setup-form': 'student' } : null)} style={{ ...card, borderColor: 'var(--mm-primary-border)', background: 'var(--mm-surface-tint)' }}>
        <h3 style={{ margin: '0 0 6px' }}>Create student account</h3>
        <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55 }}>Use the student&apos;s official district/SIS student ID (digits only), then enter the first and last name and place the student in a class. Students can no longer create a new roster identity by typing an email or made-up ID during first sign-in. The number becomes both the student&apos;s MathMaster ID (which never changes) and their district ID; if it later turns out to be wrong, correct the district ID on the student&apos;s row.</p>
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!newStudentCheck.ok) return;
          runAction(
            'student:create',
            async () => {
              const created = await teacherAdmin.createStudentAccount(newStudent);
              // Before the list reloads, so the next student's details can be typed; changed since it was sent, it stays.
              setNewStudent((current) => (current === newStudent ? { studentId: '', firstName: '', lastName: '', classId: '' } : current));
              return created;
            },
            (result) => `${formatStudentLabel(result, { includeId: true })} was created and is ready for sign-in setup.`,
          );
        }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 175px), 1fr))', gap: 10, alignItems: newStudentIdProblem ? 'start' : 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)' }}>District/SIS Student ID<input required inputMode="numeric" value={newStudent.studentId} aria-invalid={newStudentIdProblem ? 'true' : undefined} onChange={(event) => setNewStudent((current) => ({ ...current, studentId: event.target.value }))} placeholder="1500123" style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', marginTop: 5 }} /></label>
            {newStudentIdProblem && <p role="alert" style={{ margin: '5px 0 0', color: 'var(--mm-error-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.45, fontWeight: 700 }}>{newStudentIdProblem}</p>}
          </div>
          <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)' }}>First name<input required value={newStudent.firstName} onChange={(event) => setNewStudent((current) => ({ ...current, firstName: event.target.value }))} placeholder="Marlowe" style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', marginTop: 5 }} /></label>
          <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)' }}>Last name<input required value={newStudent.lastName} onChange={(event) => setNewStudent((current) => ({ ...current, lastName: event.target.value }))} placeholder="Exampleton" style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', marginTop: 5 }} /></label>
          <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)' }}>Class<select required value={newStudent.classId} onChange={(event) => setNewStudent((current) => ({ ...current, classId: event.target.value }))} style={{ ...inputStyle, width: '100%', marginTop: 5 }}><option value="">Choose a class…</option>{activeClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name} · {entry.period}{entry.teacherOfRecord ? ` · ${entry.teacherOfRecord}` : ''}</option>)}</select></label>
          <button type="submit" disabled={pendingAction === 'student:create' || !newStudentCheck.ok} style={{ ...primaryButton, marginTop: newStudentIdProblem ? 'calc(31 * var(--mm-px))' : undefined, opacity: pendingAction === 'student:create' || !newStudentCheck.ok ? 0.55 : 1 }}>{pendingAction === 'student:create' ? 'Creating…' : 'Create Student Account'}</button>
        </form>
        {(districtView ? access.loaded && !activeClasses.length : !activeClasses.length) && <p style={{ margin: '12px 0 0', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>{globalThis.__DISTRICT_SETUP_SCREENS__ && districtView ? 'Create a class under Classes before adding a student.' : 'Create an active class under Classes & rosters before adding a student.'}</p>}
        {PASTED_LIST_ROSTERING && <p style={{ margin: '14px 0 0' }}><button type="button" onClick={() => setPastedRosterOpen(true)} disabled={!activeClasses.length} style={quietButton} data-action="paste-a-list">Paste a list…</button></p>}
      </section>}

      {!districtView && !adminMode && setupCodesOn && <section style={card}>
        <h3 style={{ margin: '0 0 6px' }}>Set-up codes</h3>
        <p style={{ margin: '0 0 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55 }}>
          Each student needs their own code the first time they sign in. Print a sheet for each class, cut out the slips and hand them out. The codes last 14 days, and each works once. Printing again gives new codes to the students who are still not set up, and their old slips stop working.
        </p>
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px', display: 'grid', gap: 6 }}>
          <legend style={{ fontWeight: 800, padding: 0, marginBottom: 6 }}>Classes</legend>
          {activeClasses.map((entry) => {
            const count = (need) => access.students.filter((student) => student.classId === entry.classId && student.setupNeed === need).length;
            const usesGoogle = count('usesGoogle');
            return (
              <label key={entry.classId} style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 32 }}>
                <input type="checkbox" checked={!leftOut.includes(entry.classId)} onChange={(event) => setLeftOut((current) => (event.target.checked ? current.filter((id) => id !== entry.classId) : [...current, entry.classId]))} />
                <span>{entry.name || entry.classId}{entry.period && !String(entry.name || '').includes(entry.period) ? ` · ${entry.period}` : ''} <span style={{ color: 'var(--mm-text-muted)' }}>({count('code')} to set up{usesGoogle ? `, ${usesGoogle} using Google` : ''})</span></span>
              </label>
            );
          })}
        </fieldset>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '0 0 12px' }}>
          <input type="checkbox" checked={alsoGoogle} onChange={(event) => setAlsoGoogle(event.target.checked)} />
          <span>Also print for students who use Google, so they can choose a PIN too</span>
        </label>
        <button
          type="button"
          style={{ ...primaryButton, opacity: pendingAction === 'setup-codes' ? 0.6 : 1 }}
          disabled={pendingAction === 'setup-codes' || activeClasses.every((entry) => leftOut.includes(entry.classId))}
          onClick={async () => {
            const made = await runAction('setup-codes', () => teacherAdmin.makeStudentSetupCodes({ classIds: activeClasses.map((entry) => entry.classId).filter((id) => !leftOut.includes(id)), alsoGoogle }), null);
            if (made) setMadeCodes(made);
          }}
        >
          {pendingAction === 'setup-codes' ? 'Making codes…' : 'Print set-up codes'}
        </button>
      </section>}

      {!districtView && !adminMode && !setupCodesOn && <section style={card}>
        <h3 style={{ margin: '0 0 6px' }}>Class join codes</h3>
        <p style={{ margin: '0 0 16px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55 }}>
          Show the class&apos;s code on the board on day one. A student needs it once — to set their PIN or to connect a
          Google account. Codes belong to the real class, not just its bell period, so two classes that meet in the same period remain separate. Rotating a code never signs anyone out. If the class is told to wait because too many IDs were typed wrong, a new code ends the wait.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: '12px' }}>
          {activeClasses.map((classRecord) => {
            const code = codeByClassId[classRecord.classId];
            const busy = pendingAction === `code:${classRecord.classId}`;
            return (
              <div key={classRecord.classId} style={{ border: '1px solid var(--mm-border-soft)', borderRadius: '10px', padding: '13px 15px', background: 'var(--mm-surface-sunken)' }}>
                <div style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {classRecord.name || classRecord.classId}{classRecord.period && !String(classRecord.name || '').includes(classRecord.period) ? ` · ${classRecord.period}` : ''}
                </div>
                <div
                  style={{
                    margin: '7px 0 11px',
                    // A code is read from the back of the room; "none yet" is not a code.
                    ...(code
                      ? { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 'calc(25 * var(--mm-px))', fontWeight: 900, letterSpacing: '0.12em', color: 'var(--mm-primary-text)' }
                      : { fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-muted)' }),
                  }}
                >
                  {code || 'none yet'}
                </div>
                <button
                  type="button"
                  style={{ ...quietButton, opacity: busy ? 0.6 : 1 }}
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      `code:${classRecord.classId}`,
                      () => teacherAdmin.issueClassJoinCode({ classId: classRecord.classId, classPeriod: classRecord.period || '' }),
                      (result) => `${classRecord.name || classRecord.period || 'Class'} join code is now ${result.code}.`,
                    )
                  }
                >
                  {busy ? 'Working…' : code ? 'Generate new code' : 'Create code'}
                </button>
              </div>
            );
          })}
        </div>
      </section>}

      <section style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '6px' }}>
          <h3 style={{ margin: 0 }}>{districtView || adminMode ? 'Student accounts' : 'Student sign-in'}</h3>
          {(globalThis.__DISTRICT_SETUP_SCREENS__ ? false : districtView) ? <><button type="button" style={{ ...quietButton, opacity: 0.6, cursor: 'not-allowed', marginLeft: 'auto' }} disabled aria-describedby="district-add-student-reason">Add a student</button><button type="button" style={quietButton} onClick={refresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button><p id="district-add-student-reason" style={{ flexBasis: '100%', margin: 0, padding: '9px 12px', borderRadius: '8px', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>New students are added by the MathMaster administrator for now.</p></> : <button type="button" style={quietButton} onClick={refresh} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>}
        </div>
        <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))' }}>
          {loading
            ? 'Loading roster…'
            : districtView && !access.loaded ? 'The students could not be loaded. Press Refresh to try again.' : `${access.students.length} student${access.students.length === 1 ? '' : 's'} on the roster · ${needingSetup} still to set a PIN`}
        </p>

        {!loading && namelessCount > 0 && (
          <p role="note" style={{ margin: '0 0 12px', padding: '9px 12px', borderRadius: '8px', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
            <strong>{namelessCount} student{namelessCount === 1 ? ' has' : 's have'} no name on file.</strong>{' '}
            Add {namelessCount === 1 ? 'their name' : 'their names'} so every screen can identify {namelessCount === 1 ? 'them' : 'each one'}. Until then they show as &ldquo;Name unavailable&rdquo; with their ID.
          </p>
        )}

        {!loading && noDistrictIdCount > 0 && (
          <p data-district-id-diagnostic style={{ margin: '0 0 12px', padding: '9px 12px', borderRadius: '8px', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
            <strong>{noDistrictIdCount} student{noDistrictIdCount === 1 ? ' has' : 's have'} no usable district ID on file.</strong>{' '}
            Their grades cannot be exported until one is added with <em>Add district ID</em> or <em>Edit district ID</em>.
          </p>
        )}

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by student ID, name, teacher, email or class"
          aria-label="Search students"
          style={{ ...inputStyle, width: '100%', maxWidth: '420px', marginBottom: '14px' }}
        />

        {/* Only about a search: an empty roster is counted above ("0 students on the roster"). */}
        {!loading && (districtView ? access.loaded && (search.trim() || !access.students.length) : search.trim()) && filteredStudents.length === 0 && (
          <p style={{ color: 'var(--mm-text-muted)' }}>{districtView && !access.students.length ? globalThis.__DISTRICT_SETUP_SCREENS__ ? 'Your district has no students yet. Create the first account above.' : 'Your district has no students yet. The MathMaster administrator adds them. Students in no class, or in a class not yet labelled with your district, are not shown here. The MathMaster administrator can see them.' : 'No students match that search.'}</p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {filteredStudents.map((student) => {
            const resetting = pendingAction === `reset:${student.studentId}`;
            const unlinking = pendingAction === `unlink:${student.studentId}`;
            const assigning = pendingAction === `assign:${student.studentId}`;
            const nameMissing = isNameMissing(student);
            const editingName = nameEditor?.studentId === student.studentId;
            const savingName = pendingAction === `name:${student.studentId}`;
            const studentLabel = formatStudentLabel(student, { includeId: true });
            const district = describeStudentDistrictId(student);
            const editingDistrict = districtEditor?.studentId === student.studentId;
            const assignmentDraft = assignmentDrafts[student.studentId] || {
              classId: student.classId || '',
            };
            return (
              <div
                key={student.studentId}
                data-sign-in-row
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '14px',
                  flexWrap: 'wrap',
                  padding: '12px 15px',
                  border: '1px solid var(--mm-border-soft)',
                  borderRadius: '10px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: 'calc(16 * var(--mm-px))', ...(nameMissing ? { color: 'var(--mm-warning-text)', fontStyle: 'italic' } : {}) }}>{formatStudentName(student)}</strong><span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}> · MathMaster ID {student.studentId}</span>
                  <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: '3px', wordBreak: 'break-word' }}>
                    {student.classPeriod}
                    {/* On the teacher's own list, only another teacher is worth naming. */}
                    {student.assignedTeacherEmail && (adminMode || student.assignedTeacherEmail.toLowerCase() !== String(signedInEmail || '').toLowerCase()) && <> · Teacher: {student.assignedTeacherEmail}</>}
                    {student.linkedEmail && <> · {student.linkedEmail}</>}
                  </div>
                  {signInSetWords(student) && <div data-sign-in-set style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: '3px' }}>{signInSetWords(student)}</div>}
                  {/* The district ID is printed only when it is not the
                      MathMaster ID, so a difference stands out and the same
                      number never appears twice on one row. */}
                  <div
                    data-district-id-status={district.status}
                    style={{ fontSize: 'calc(13 * var(--mm-px))', marginTop: '3px', color: district.tone === 'warning' ? 'var(--mm-warning-text)' : 'var(--mm-text-muted)' }}
                  >
                    {district.status === DISTRICT_ID_STATUS.SAME && <>District ID: same as the MathMaster ID</>}
                    {district.status === DISTRICT_ID_STATUS.DIFFERS && <><strong style={{ color: 'var(--mm-text)' }}>District ID {district.districtId}</strong> · {district.note}</>}
                    {(district.status === DISTRICT_ID_STATUS.MISSING || district.status === DISTRICT_ID_STATUS.INVALID) && <>{district.note}</>}
                  </div>
                </div>

                {(districtView || (adminMode && isRootAdmin)) && <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'end', flex: '1 1 390px' }}>
                  <label style={{ fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)', flex: '1 1 250px' }}>CLASS<select value={globalThis.__DISTRICT_SETUP_SCREENS__ && districtView && !activeClasses.some((entry) => entry.classId === assignmentDraft.classId) ? '' : assignmentDraft.classId} onChange={(event) => setAssignmentDrafts((current) => ({ ...current, [student.studentId]: { classId: event.target.value } }))} style={{ ...inputStyle, display: 'block', width: '100%', marginTop: 3, minHeight: 36, fontSize: 'calc(12 * var(--mm-px))' }}>{globalThis.__DISTRICT_SETUP_SCREENS__ && districtView ? <option value="" disabled>Choose a class…</option> : <option value="">No class</option>}{activeClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name} · {entry.period}{entry.teacherOfRecord ? ` · ${entry.teacherOfRecord}` : ''}</option>)}</select></label>
                  <button type="button" disabled={globalThis.__DISTRICT_SETUP_SCREENS__ && districtView ? assigning || !activeClasses.some((entry) => entry.classId === assignmentDraft.classId) : assigning} onClick={() => runAction(`assign:${student.studentId}`, () => teacherAdmin.setStudentClass({ studentId: student.studentId, classId: assignmentDraft.classId }), () => { const target = activeClasses.find((entry) => entry.classId === assignmentDraft.classId); return `${studentLabel} was ${target ? `moved to ${target.name}` : 'removed from their class'}.`; })} style={{ ...quietButton, minHeight: 36, color: 'var(--mm-primary-text)', opacity: assigning ? 0.6 : 1 }}>{assigning ? 'Saving…' : 'Save class'}</button>
                </div>}

                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexWrap: 'wrap' }}>
                  {setupCodesOn && !student.classId && [undefined, null, '', 'Unassigned'].includes(student.classPeriod) && <span style={pill('var(--mm-warning-soft)', 'var(--mm-warning-text)')}>Not in a class yet</span>}
                  {student.resetRequired ? (
                    <span style={pill('var(--mm-warning-soft)', 'var(--mm-warning-text)')}>PIN reset pending</span>
                  ) : student.hasPasscode ? (
                    <span style={pill('var(--mm-success-bg)', 'var(--mm-success-text)')}>PIN set</span>
                  ) : (
                    <span style={pill('var(--mm-surface-control)', 'var(--mm-text)')}>No PIN yet</span>
                  )}
                  {student.linkedEmail && <span style={pill('var(--mm-primary-soft)', 'var(--mm-primary-text)')}>Google linked</span>}
                  {student.mergedInto && <span style={pill('var(--mm-surface-control)', 'var(--mm-text)')}>Combined into {student.mergedInto}</span>}

                  <button
                    type="button"
                    style={{ ...quietButton, ...(nameMissing ? { borderColor: '#f9ab00', color: 'var(--mm-warning-text)' } : {}) }}
                    aria-expanded={editingName}
                    aria-label={`${nameMissing ? 'Add name' : 'Edit name'} for ${studentLabel}`}
                    onClick={() => (editingName ? setNameEditor(null) : openNameEditor(student))}
                  >
                    {nameMissing ? 'Add name' : 'Edit name'}
                  </button>

                  <button
                    type="button"
                    style={{ ...quietButton, ...(district.exportable ? {} : { borderColor: '#f9ab00', color: 'var(--mm-warning-text)' }) }}
                    aria-expanded={editingDistrict}
                    aria-label={`${district.actionLabel} for ${studentLabel}`}
                    onClick={() => setDistrictEditor(editingDistrict ? null : { studentId: student.studentId, error: '' })}
                  >
                    {district.actionLabel}
                  </button>

                  <button
                    type="button"
                    style={{ ...quietButton, opacity: resetting ? 0.6 : 1 }}
                    disabled={resetting}
                    title={student.hasPasscode ? 'Clear this PIN so the student chooses a new one' : setupCodesOn ? 'Give this student a new code to choose a PIN with' : 'Let this student choose a PIN with the class code'}
                    onClick={async () => {
                      const reset = await runAction(
                        `reset:${student.studentId}`,
                        () => teacherAdmin.resetStudentPasscode(student.studentId),
                        setupCodesOn ? (done) => (done.setupCode
                          ? `${studentLabel} has a new set-up code. They are signed out everywhere within the hour.${student.linkedEmail ? ' Their Google account still works: if your student did not link it, press Unlink Google too.' : ''}`
                          : `${studentLabel} has no PIN now, and got no code: they need to be active and in a class first.`) : `${studentLabel} can now set a new PIN with the class code, in the next 7 days. They are signed out everywhere within the hour.${student.linkedEmail ? ' Their Google account still works: if your student did not link it, press Unlink Google too.' : ''} If someone else used this account, make a new class code first.`,
                      );
                      if (reset?.setupCode) setMadeCodes({ expiresAt: reset.setupCodeExpiresAt, sheets: [{ slips: [{ ...student, code: reset.setupCode }] }] });
                    }}
                  >
                    {resetting ? 'Working…' : setupCodesOn ? 'New set-up code' : 'Reset PIN'}
                  </button>

                  {!districtView && student.linkedEmail && (
                    <button
                      type="button"
                      style={{ ...quietButton, opacity: unlinking ? 0.6 : 1 }}
                      disabled={unlinking}
                      title="Disconnect the Google account from this student"
                      onClick={() =>
                        runAction(
                          `unlink:${student.studentId}`,
                          () => teacherAdmin.unlinkStudentAccount(student.studentId),
                          `${studentLabel} is no longer linked to a Google account. They are signed out everywhere within the hour.${student.hasPasscode ? ` Their PIN still works: if your student did not choose it, press ${setupCodesOn ? 'New set-up code' : 'Reset PIN'} too.` : ''}${setupCodesOn ? ' To link another Google account, they need a new set-up code or their PIN.' : ' If someone else used this account, make a new class code first.'}`,
                        )
                      }
                    >
                      {unlinking ? 'Unlinking…' : 'Unlink Google'}
                    </button>
                  )}
                  {(districtView || (adminMode && isRootAdmin)) && !student.mergedInto && (
                    <button type="button" onClick={() => setCombineTarget(student)} aria-label={`Combine with another account: ${studentLabel}`} style={quietButton}>Combine with another account…</button>
                  )}
                  {districtView ? (
                    <button type="button" disabled={pendingAction === `status:${student.studentId}`} onClick={() => runAction(`status:${student.studentId}`, () => teacherAdmin.setStudentAccountStatus({ studentId: student.studentId, active: student.status === 'disabled' }), student.status === 'disabled' ? `${studentLabel} can sign in again.` : `${studentLabel} is turned off. Records kept.`)} style={quietButton}>{student.status === 'disabled' ? 'Turn on' : 'Turn off'}</button>
                  ) : adminMode && isRootAdmin && (
                    <button type="button" aria-expanded={moreFor === student.studentId} aria-label={`More for ${studentLabel}`} onClick={() => setMoreFor(moreFor === student.studentId ? '' : student.studentId)} style={quietButton}>More…</button>
                  )}
                </div>

                {adminMode && isRootAdmin && moreFor === student.studentId && (
                  <div style={{ flex: '1 1 100%', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--mm-border)' }}>
                    <p style={{ flex: '1 1 320px', margin: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
                      Deleting erases the student’s account and their work, and cannot be undone. To only take them out of a class or stop their sign-in, use Classes &amp; rosters.
                    </p>
                    <button type="button" onClick={() => { setDeleteTarget(student); setDeleteConfirmation(''); }} style={{ ...quietButton, borderColor: '#d93025', color: 'var(--mm-error-text)' }}>Permanently delete</button>
                  </div>
                )}

                {editingName && (
                  <form
                    onSubmit={saveStudentName}
                    aria-label={`${nameMissing ? 'Add name' : 'Edit name'} for ${studentLabel}`}
                    style={{ flex: '1 1 100%', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end', paddingTop: 4 }}
                  >
                    <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)', flex: '1 1 170px' }}>First name<input required autoFocus value={nameEditor.firstName} onChange={(event) => setNameEditor((current) => ({ ...current, firstName: event.target.value, error: '' }))} maxLength={80} autoComplete="off" style={{ ...inputStyle, display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4, minHeight: 36 }} /></label>
                    <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)', flex: '1 1 170px' }}>Last name<input required value={nameEditor.lastName} onChange={(event) => setNameEditor((current) => ({ ...current, lastName: event.target.value, error: '' }))} maxLength={80} autoComplete="off" style={{ ...inputStyle, display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4, minHeight: 36 }} /></label>
                    <button type="submit" disabled={savingName} style={{ ...primaryButton, minHeight: 36, opacity: savingName ? 0.6 : 1 }}>{savingName ? 'Saving…' : 'Save name'}</button>
                    <button type="button" disabled={savingName} onClick={() => setNameEditor(null)} style={{ ...quietButton, minHeight: 36 }}>Cancel</button>
                    {nameEditor.error && <p role="alert" style={{ flex: '1 1 100%', margin: 0, color: 'var(--mm-error-text)', fontSize: 'calc(13 * var(--mm-px))' }}>{nameEditor.error}</p>}
                  </form>
                )}

                {editingDistrict && (
                  <DistrictIdEditor
                    student={student}
                    studentLabel={studentLabel}
                    saving={pendingAction === `district:${student.studentId}`}
                    error={districtEditor.error}
                    onSave={(districtId) => saveStudentDistrictId(student, districtId)}
                    onCancel={() => setDistrictEditor(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {(districtView || (adminMode && isRootAdmin)) && <section style={card}>
        <h3 style={{ margin: '0 0 6px' }}>Teacher accounts</h3>
        <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55 }}>
          {districtView
            ? globalThis.__DISTRICT_SETUP_SCREENS__ ? 'Your district\u2019s teachers. Add one with the Google address they sign in with. They see the students in the classes you give them. A district administrator\u2019s access, yours included, is changed by the MathMaster administrator.' : 'Your district\u2019s teachers. You can turn a teacher\u2019s access on or off; a district administrator\u2019s access, yours included, is changed by the MathMaster administrator.'
            : 'Each teacher listed here can sign in, unless marked Revoked. A teacher sees the roster, grades and work of their own students, and the lessons other teachers have made. Only the root administrator sees every student.'}
        </p>

        {(globalThis.__DISTRICT_SETUP_SCREENS__ ? true : !districtView) && <form
          {...(globalThis.__DISTRICT_SETUP_SCREENS__ ? { 'data-setup-form': 'teacher' } : null)}
          onSubmit={(event) => {
            event.preventDefault();
            if (!teacherEmail.trim()) return;
            runAction(
              'teacher:add',
              async () => {
                const added = await teacherAdmin.setTeacherAccess(teacherEmail.trim(), true);
                setTeacherEmail((current) => (current === teacherEmail ? '' : current));
                return added;
              },
              (result) => `${result.email} can now sign in as a teacher.`,
            );
          }}
          style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}
        >
          <input
            type="email"
            value={teacherEmail}
            onChange={(event) => setTeacherEmail(event.target.value)}
            placeholder="colleague@school.org"
            aria-label="Teacher email to grant access"
            style={{ ...inputStyle, flex: '1 1 260px' }}
          />
          <button type="submit" style={{ ...primaryButton, opacity: pendingAction === 'teacher:add' ? 0.6 : 1 }} disabled={pendingAction === 'teacher:add'}>
            {pendingAction === 'teacher:add' ? 'Adding…' : 'Grant teacher access'}
          </button>
        </form>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {(districtView ? access.loaded && access.teachers.length === 0 && !loading : access.teachers.length === 0 && !loading) && (
            <p style={{ color: 'var(--mm-text-muted)', margin: 0 }}>{districtView ? (globalThis.__DISTRICT_SETUP_SCREENS__ ? 'Your district has no teachers yet. Add the first one above.' : 'Your district has no teachers yet. The MathMaster administrator adds them.') : 'No teachers have been added in-app yet.'}</p>
          )}
          {access.teachers.map((teacher) => {
            const isSelf = signedInEmail && teacher.email === signedInEmail.toLowerCase();
            const busy = pendingAction === `teacher:${teacher.email}`;
            return (
              <div
                key={teacher.email}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  padding: '11px 15px',
                  border: '1px solid var(--mm-border-soft)',
                  borderRadius: '10px',
                }}
              >
                <div style={{ minWidth: 0, wordBreak: 'break-word' }}><div><strong>{teacher.email}</strong>{districtView ? teacher.accessLevel === 'districtAdmin' && <span style={{ ...pill('var(--mm-primary-soft)', 'var(--mm-primary-text)'), marginLeft: 9 }}>District administrator</span> : teacher.accessLevel === 'rootAdmin' && <span style={{ ...pill('#202124', '#fff'), marginLeft: 9 }}>Root admin</span>}{isSelf && <span style={{ ...pill('var(--mm-primary-soft)', 'var(--mm-primary-text)'), marginLeft: '9px' }}>You</span>}{!teacher.active && <span style={{ ...pill('var(--mm-surface-control)', 'var(--mm-text)'), marginLeft: '9px' }}>Revoked</span>}</div><div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{districtView ? (teacher.hasSignedIn ? 'Has signed in' : 'Has not signed in yet') : teacher.hasSignedIn ? `Last sign-in: ${teacher.lastSignInAt ? new Date(teacher.lastSignInAt).toLocaleString() : 'recorded account'}` : 'Has not signed in yet'}</div></div>
                {(districtView ? !(isSelf || teacher.accessLevel === 'districtAdmin') : teacher.accessLevel !== 'rootAdmin') && <label style={{ display: 'flex', gap: 7, alignItems: 'center', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
                  <input type="checkbox" checked={teacher.assignmentRepairer === true} disabled={busy || !teacher.active || isSelf} onChange={(event) => runAction(`teacher:${teacher.email}`, () => teacherAdmin.setAssignmentRepairerAccess(teacher.email, event.target.checked), `${teacher.email}'s Assignment Repairer capability was updated. Sign-in tokens will refresh on the next session.`)} />
                  Assignment Repairer · Can run Full Assignment Audit
                </label>}
                {districtView && (isSelf || teacher.accessLevel === 'districtAdmin') ? <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Changed by the MathMaster administrator</span> : <button
                  type="button"
                  style={{ ...quietButton, opacity: busy ? 0.6 : 1 }}
                  // Revoking your own access would lock you out of this page.
                  disabled={busy || isSelf}
                  title={isSelf ? 'You cannot change your own access here' : undefined}
                  onClick={() =>
                    runAction(
                      `teacher:${teacher.email}`,
                      () => teacherAdmin.setTeacherAccess(teacher.email, !teacher.active),
                      teacher.active ? `${teacher.email} can no longer sign in as a teacher.` : `${teacher.email} can sign in as a teacher again.`,
                    )
                  }
                >
                  {busy ? 'Working…' : teacher.active ? 'Revoke' : 'Restore'}
                </button>}
              </div>
            );
          })}
        </div>

        {access.bootstrapTeachers.length > 0 && (
          <p style={{ margin: '16px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
            Always authorized from deployment configuration (<code>INITIAL_TEACHER_EMAILS</code>):{' '}
            <strong>{access.bootstrapTeachers.join(', ')}</strong>. Remove them there once real teacher accounts exist.
          </p>
        )}
      </section>}

      {adminMode && isRootAdmin && <section style={card}>
        <h3 style={{ margin: '0 0 6px' }}>Set-up codes: {setupCodesOn ? 'on' : 'off'}</h3>
        <p style={{ margin: '0 0 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55 }}>
          {setupCodesOn
            ? 'Each student needs their own code from their teacher the first time they sign in. Class codes are not used. Turning this off brings the class codes back; students who are set up are not affected. A code not used yet works again if you turn this on before its last day.'
            : 'Students use their class code the first time they sign in. Turned on, each student needs their own code from a sheet their teacher prints, and class codes are not used. Students who are set up are not affected.'}
        </p>
        <button type="button" style={quietButton} disabled={pendingAction === 'setup-codes:turn'} onClick={() => runAction('setup-codes:turn', () => teacherAdmin.turnStudentSetupCodes(!setupCodesOn), (result) => `Set-up codes are ${result.on ? 'on' : 'off'}.`)}>
          {pendingAction === 'setup-codes:turn' ? 'Working…' : setupCodesOn ? 'Turn set-up codes off' : 'Turn set-up codes on'}
        </button>
      </section>}

      {(districtView || (adminMode && isRootAdmin)) && <section style={card}>
        <h3 style={{ margin: '0 0 6px' }}>Administrative audit log</h3>
        <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))' }}>{districtView ? 'Your district\u2019s changes only, newest first. Changes made before your district\u2019s records were labelled are not shown.' : 'Recent privileged account-management actions. Student erasure receipts do not retain deleted instructional data.'}</p>
        {auditEvents.length === 0 ? <p style={{ color: 'var(--mm-text-muted)' }}>{districtView ? (loading ? 'Loading your district\u2019s changes…' : access.auditLoaded ? 'No changes recorded for your district yet.' : 'The changes could not be loaded. Press Refresh to try again.') : 'No administrative actions recorded yet.'}</p> : <div role="region" aria-label="Administrative audit log entries" tabIndex={0} style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(12 * var(--mm-px))' }}><thead><tr style={{ background: 'var(--mm-surface-sunken)' }}><th style={{ textAlign: 'left', padding: 9 }}>When</th><th style={{ textAlign: 'left' }}>Actor</th><th style={{ textAlign: 'left' }}>Action</th><th style={{ textAlign: 'left' }}>Target / receipt</th></tr></thead><tbody>{auditEvents.map((event) => <tr key={event.id} style={{ borderBottom: '1px solid var(--mm-border-soft)' }}><td style={{ padding: 9 }}>{event.createdAt ? new Date(event.createdAt).toLocaleString() : '—'}</td><td>{event.actorEmail || '—'}</td><td>{String(event.action || '').replaceAll('_', ' ')}</td><td>{event.target || '—'}</td></tr>)}</tbody></table></div>}
      </section>}

      {madeCodes && <Suspense fallback={null}><SetupCodeSheet made={madeCodes} onClose={() => setMadeCodes(null)} /></Suspense>}

      {(districtView ? combineTarget : combineTarget && adminMode && isRootAdmin) && (
        <Suspense fallback={null}>
          <CombineAccountsDialog
            keepStudent={combineTarget}
            students={access.students}
            onClose={() => setCombineTarget(null)}
            onCombined={async (message) => {
              setCombineTarget(null);
              setError(null);
              setStatus(message);
              await refresh();
              onStudentIdentityChanged?.();
            }}
          />
        </Suspense>
      )}

      {PASTED_LIST_ROSTERING && pastedRosterOpen && canCreateStudents && (
        <Suspense fallback={null}>
          <PastedRosterDialog
            classes={activeClasses}
            students={access.students}
            checkNewStudentAccount={checkNewStudentAccount}
            onClose={async ({ answered = 0 } = {}) => {
              setPastedRosterOpen(false);
              if (!answered) return;
              await refresh();
              onStudentIdentityChanged?.();
            }}
          />
        </Suspense>
      )}

      {deleteTarget && adminMode && isRootAdmin && (
        <div role="presentation" style={{ position: 'fixed', inset: 0, zIndex: 12000, display: 'grid', placeItems: 'center', padding: 20, background: 'rgba(32,33,36,.72)' }}>
          <Dialog as="section" aria-label="Permanent student deletion" onClose={() => { setDeleteTarget(null); setDeleteConfirmation(''); }} closeOnEscape={pendingAction !== `delete:${deleteTarget.studentId}`} style={{ width: 'min(560px, 96vw)', padding: 24, borderRadius: 14, background: 'var(--mm-surface)', boxShadow: '0 24px 70px rgba(0,0,0,.3)' }}>
            <h3 style={{ marginTop: 0, color: 'var(--mm-error-text)' }}>Permanently delete {formatStudentLabel(deleteTarget, { includeId: true })}?</h3>
            <p style={{ lineHeight: 1.55 }}>{globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? 'This erases the student\'s sign-in identity and MathMaster grades, submissions, mastery/retention state, My Math Path history, labs, secure-exam data, and supports. ' : 'This erases the student\'s sign-in identity and MathMaster grades, submissions, mastery/retention state, My Math Path history, labs, secure-exam data, supports, and Classroom linkage records. '}<strong>This cannot be undone.</strong></p>
            <label style={{ display: 'block', fontWeight: 800 }}>Type <code>DELETE {deleteTarget.studentId}</code> to confirm<input autoFocus value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} style={{ ...inputStyle, width: '100%', marginTop: 7, boxSizing: 'border-box' }} /></label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}><button type="button" onClick={() => { setDeleteTarget(null); setDeleteConfirmation(''); }} style={quietButton}>Cancel</button><button type="button" disabled={deleteConfirmation !== `DELETE ${deleteTarget.studentId}` || pendingAction === `delete:${deleteTarget.studentId}`} onClick={confirmPermanentDeletion} style={{ ...primaryButton, background: deleteConfirmation === `DELETE ${deleteTarget.studentId}` ? '#b3261e' : '#dadce0' }}>{pendingAction === `delete:${deleteTarget.studentId}` ? 'Deleting…' : 'Permanently Delete Student'}</button></div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
