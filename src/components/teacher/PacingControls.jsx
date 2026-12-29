// The standards' official wording, which this shows (platform/path/standardsText.js).
import '../../texasStandards.js';
import { useMemo, useState } from 'react';
import { CLASS_PERIODS, assignmentIsForStudent } from '../../assignmentLifecycle';
import { getSkillGraph, describeSkill } from '../../platform/path/skillGraph';
import { explainForStudent } from '../../platform/path/recommendationEngine';
import { buildStudentPathOptions, deriveAutomaticClassPacing, resolvePacingProvider } from '../../platform/path/studentPathOptions';
import { districtHasNoCalendar } from '../../platform/path/districtUnits';
import { describeToday, loadCalendar } from '../../platform/path/curriculumCalendar';
import {
  OVERRIDE_ACTIONS, normalizePacingByClass, overridesForClassContext, removeOverride, upsertOverride,
} from '../../platform/path/pathStore';

// Teacher pacing and skill overrides.
//
// This screen is an OPTIONAL teacher override over autonomous pacing. Students
// have a Path without touching this page; teachers use it only when the live
// calendar/assignment anchor needs a local adjustment.
//
// What is set here reaches students directly: Recommended for You and the
// student Path are both built from this pacing, so a position set on this
// screen changes what a student is offered on their next visit. The preview at
// the bottom is the engine's real output rather than a mock, so it is the same
// answer the student will get.
//
// The course follows the CLASS. A teacher with an Algebra I period and an
// Algebra II Honors period must not be shown one course's skill graph for both,
// so the course is resolved from the selected class rather than fixed here.

const panel = { border: '1px solid var(--mm-border)', borderRadius: 12, background: 'var(--mm-surface)', padding: 16, marginBottom: 16 };
const heading = { margin: '0 0 4px', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)' };
const note = { color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55, margin: '0 0 14px' };
const control = {
  minHeight: 44, fontSize: 'calc(15 * var(--mm-px))', padding: '9px 10px', border: '1px solid var(--mm-border)',
  borderRadius: 8, boxSizing: 'border-box', background: 'var(--mm-surface)', color: 'var(--mm-text-strong)',
};
const chipButton = (active) => ({
  minHeight: 40, padding: '7px 12px', borderRadius: 999, cursor: 'pointer',
  border: `1px solid ${active ? '#1a73e8' : 'var(--mm-tint-border)'}`,
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
  color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))',
});

const ACTION_LABEL = {
  open: 'Open now',
  recommend: 'Recommend',
  priority: 'Make priority',
  hide: 'Hide',
};

const STATUS_STYLE = {
  required: { background: '#4a148c', color: '#fff' },
  remediation: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  priority: { background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' },
  recommended: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
  available: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  extension: { background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' },
  future: { background: 'var(--mm-surface-sunken)', color: 'var(--mm-text-subtle)' },
  locked: { background: 'var(--mm-surface-control)', color: 'var(--mm-text-subtle)' },
  mastered: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
};

const PREVIEW_ORDER = ['required', 'remediation', 'priority', 'recommended', 'available', 'extension', 'future', 'locked'];

// What a teacher in a district with no teaching calendar reads, in the owner's words (Q324).
const NO_DISTRICT_CALENDAR_SENTENCE = 'This district has no teaching calendar in MathMaster yet. Windows are spread evenly across the year until one is added.';

export default function PacingControls({
  // The fallback for a class with no course set, not a global setting.
  courseId: fallbackCourseId = 'algebra1',
  classes = [],
  assignments = [],
  // period -> { course, courseLabel, ... }, exactly as the teacher's class
  // settings store it.
  courseProfiles = {},
  nowValue = Date.now(),
  pacingByClass = {},
  overrides = [],
  onSavePacing,
  onSaveOverrides,
  busy = false,
  // The class the workspace is in. Pacing is a fact about one class, so this
  // screen follows the class bar rather than keeping its own selection — one of
  // the nine independent selectors that let a teacher edit Period 5's pacing
  // while every other tab was showing Period 3.
  activeClassId = null,
}) {
  const classOptions = useMemo(() => {
    const live = (Array.isArray(classes) ? classes : [])
      .filter((entry) => entry?.classId && entry?.status !== 'archived')
      .map((entry) => ({
        key: entry.classId,
        period: entry.period || '',
        name: entry.name || entry.classId,
        course: entry.course || fallbackCourseId,
        courseLevel: entry.courseLevel || 'standard',
        courseLabel: entry.courseLabel || entry.name || entry.course || fallbackCourseId,
      }));
    if (live.length) return live;
    return CLASS_PERIODS.map((period) => ({
      key: period,
      period,
      name: period,
      course: courseProfiles?.[period]?.course || fallbackCourseId,
      courseLevel: courseProfiles?.[period]?.courseLevel || 'standard',
      courseLabel: courseProfiles?.[period]?.courseLabel || courseProfiles?.[period]?.course || fallbackCourseId,
    }));
  }, [classes, courseProfiles, fallbackCourseId]);

  // Local state remains ONLY as the fallback for a school with no class records,
  // where the class bar has nothing to offer and this list is periods.
  const [selectedClassKey, setSelectedClassKey] = useState('');
  const preferredKey = classOptions.some((entry) => entry.key === activeClassId)
    ? activeClassId
    : selectedClassKey;
  const classId = classOptions.some((entry) => entry.key === preferredKey)
    ? preferredKey
    : (classOptions[0]?.key || CLASS_PERIODS[0] || 'Period 1');
  const selectedClass = classOptions.find((entry) => entry.key === classId) || null;
  const classProfile = selectedClass || courseProfiles?.[selectedClass?.period || classId] || null;
  const courseId = classProfile?.course || fallbackCourseId;
  const [skillFilter, setSkillFilter] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const classAssignments = useMemo(() => (
    (Array.isArray(assignments) ? assignments : []).filter((assignment) => assignmentIsForStudent(assignment, {
      classId: selectedClass?.classId || null,
      classPeriod: selectedClass?.period || null,
    }))
  ), [assignments, selectedClass]);

  const skills = useMemo(() => getSkillGraph(courseId), [courseId]);
  const storedPacing = useMemo(() => {
    const normalized = normalizePacingByClass(pacingByClass);
    return normalized[classId] || (selectedClass?.period ? normalized[selectedClass.period] : null) || null;
  }, [pacingByClass, classId, selectedClass]);
  const pacing = useMemo(() => (
    storedPacing || deriveAutomaticClassPacing({ courseId, assignments: classAssignments, skills, nowValue })
  ), [storedPacing, courseId, classAssignments, skills, nowValue]);
  const classOverrides = useMemo(() => overridesForClassContext(overrides, {
    classId,
    classPeriod: selectedClass?.period || '',
  }), [overrides, classId, selectedClass]);
  const overrideBySkill = useMemo(
    () => Object.fromEntries(classOverrides.map((entry) => [entry.skillId, entry])),
    [classOverrides],
  );

  // The same resolver the student path uses, so this preview cannot be built
  // on a different provider from the one students actually get.
  const provider = useMemo(
    () => resolvePacingProvider({ courseId, skills, pacing, nowValue }),
    [courseId, skills, pacing, nowValue],
  );
  const isProvisional = provider.isProvisional !== false;
  const calendarToday = useMemo(
    () => (provider.loaded ? describeToday(provider.loaded, nowValue) : null),
    [provider, nowValue],
  );

  const preview = useMemo(() => buildStudentPathOptions({
    student: { id: 'preview', gradesByAssignment: {} },
    assignments: classAssignments,
    courseId,
    pacing,
    teacherOverrides: classOverrides,
    nowValue,
  }) || { recommended: [], available: [], confidence: { level: 'low', message: '' } },
  [courseId, pacing, classOverrides, classAssignments, nowValue]);

  const setPacingField = (field, value) => {
    onSavePacing?.({
      ...pacingByClass,
      [classId]: { ...pacing, [field]: value },
    }, ...(globalThis.__OWN_CLASS_CHOICES__ ? [classId] : []));
  };

  const applyOverride = (skillId, action) => {
    const existing = overrideBySkill[skillId];
    // Tapping the active action again clears it — a toggle, so a teacher can
    // undo without hunting for a separate remove control.
    const next = existing?.action === action
      ? removeOverride(overrides, { classId, skillId })
      : upsertOverride(overrides, { classId, skillId, action });
    onSaveOverrides?.(next, ...(globalThis.__OWN_CLASS_CHOICES__ ? [classId] : []));
  };

  const filteredSkills = useMemo(() => {
    const query = skillFilter.trim().toLowerCase();
    const list = query
      ? skills.filter((skill) => describeSkill(skill.skillId).label.toLowerCase().includes(query))
      : skills;
    // Skills the teacher has already acted on float to the top; otherwise a
    // change made ten minutes ago is invisible in a list of fifty.
    return [...list].sort((a, b) => Number(Boolean(overrideBySkill[b.skillId])) - Number(Boolean(overrideBySkill[a.skillId])));
  }, [skills, skillFilter, overrideBySkill]);

  return (
    <div style={{ textAlign: 'left' }}>
      <div style={{ ...panel, borderLeft: '5px solid #f9ab00' }}>
        <h3 aria-level={2} style={heading}>Curriculum pacing</h3>
        <p style={note}>
          MathMaster runs this class autonomously by default. Use these controls only when you want to override
          where the class sits in the course. Pacing affects timing; prerequisites and mastery still decide readiness.
        </p>
        <div style={{ padding: '10px 12px', borderRadius: 8, background: storedPacing ? 'var(--mm-primary-subtle)' : 'var(--mm-success-bg)', color: storedPacing ? 'var(--mm-primary-text)' : 'var(--mm-success-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, marginBottom: 14 }}>
          <strong>{!storedPacing ? 'Automatic pacing is active.' : isProvisional ? 'Manual pacing override is active.' : 'Your own numbers are saved, but not in use.'}</strong>{' '}
          {storedPacing
            ? (isProvisional ? 'Students still get work that fits what they know. The part you choose changes only the timing.' : 'The district calendar sets the timing for this class.')
            : 'No setup is required. MathMaster follows the district calendar when there is one, and otherwise the lessons you have open.'}
          {storedPacing && normalizePacingByClass(pacingByClass)[classId] && (
            <button type="button" disabled={busy} onClick={() => {
              const next = { ...pacingByClass };
              delete next[classId];
              onSavePacing?.(next, ...(globalThis.__OWN_CLASS_CHOICES__ ? [classId] : []));
            }} style={{ marginLeft: 10, minHeight: 34, padding: '5px 10px', border: '1px solid var(--mm-primary-border)', borderRadius: 7, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: busy ? 'wait' : 'pointer' }}>
              Return to automatic
            </button>
          )}
        </div>
        {isProvisional ? (
          <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, marginBottom: 14 }}>
            {globalThis.__PACING_CALENDARS__ && districtHasNoCalendar() ? NO_DISTRICT_CALENDAR_SENTENCE : (
              <>
                <strong>No district calendar is in use for this course right now.</strong> MathMaster has
                split its skills evenly into parts. The part you choose here counts; which skills fall in
                it is an estimate until a calendar is in use.
              </>
            )}
          </div>
        ) : (
          <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, marginBottom: 14 }}>
            <strong>2026-27 district calendar is active.</strong>
            {calendarToday?.current?.length
              ? ` Today your classes are on ${calendarToday.current.filter((w) => w.curriculumType === 'module' || w.curriculumType === 'review').map((w) => w.title).join(', ') || 'scheduled work'}.`
              : ' No teaching is scheduled for today.'}
            {calendarToday?.upcoming?.length
              ? ` Opening early: ${calendarToday.upcoming.map((w) => w.title).join(', ')}.`
              : ''}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 14 }}>
          <label style={{ fontWeight: 800 }}>{classes.length ? 'Class (set above)' : 'Class period'}
            <select
              value={classId}
              onChange={(event) => setSelectedClassKey(event.target.value)}
              disabled={classes.length > 0}
              style={{ ...control, width: '100%', marginTop: 6, background: classes.length ? 'var(--mm-surface-control)' : undefined }}
            >
              {classOptions.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.period ? `${entry.name} · ${entry.period}` : entry.name} · {entry.courseLevel === 'honors' ? 'Honors' : 'Standard'}
                </option>
              ))}
            </select>
            <span style={{ display: 'block', marginTop: 6, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>
              {classProfile?.courseLabel
                ? `Pacing, skills and preview below are ${classProfile.courseLabel}.`
                : 'No course set for this class, so Algebra I is assumed.'}
            </span>
          </label>
          <label style={{ fontWeight: 800 }}>Parts in the course
            <input
              type="number" min="1" max="40" value={pacing.windowCount} disabled={busy}
              onChange={(event) => setPacingField('windowCount', Number(event.target.value))}
              style={{ ...control, width: '100%', marginTop: 6 }}
            />
          </label>
          <label style={{ fontWeight: 800 }}>How far ahead, in parts
            <input
              type="number" min="0" max="6" value={pacing.accelerationRadius} disabled={busy}
              onChange={(event) => setPacingField('accelerationRadius', Number(event.target.value))}
              style={{ ...control, width: '100%', marginTop: 6 }}
            />
          </label>
        </div>

        {isProvisional && <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>
            Current position — part {pacing.currentWindow} of {pacing.windowCount}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {Array.from({ length: pacing.windowCount }, (_, index) => index + 1).map((window) => (
              <button
                key={window} type="button" disabled={busy}
                onClick={() => setPacingField('currentWindow', window)}
                style={chipButton(window === pacing.currentWindow)}
                aria-pressed={window === pacing.currentWindow}
              >
                {window}
              </button>
            ))}
          </div>
          <p style={{ ...note, margin: '10px 0 0' }}>
            Moving the position changes what MathMaster recommends. It never erases mastery
            history — a class that falls behind keeps everything its students have shown.
          </p>
        </div>}
        {!isProvisional && (
          <p style={{ ...note, margin: '14px 0 0' }}>
            The district calendar and today&apos;s date say where this class is, so there is nothing to
            set by hand. The two numbers above count only when no calendar is in use. Use the overrides
            below to open, delay or prioritise individual skills for this class.
          </p>
        )}
      </div>

      <div style={panel}>
        <h3 aria-level={2} style={heading}>Skill overrides for {selectedClass?.name || classId}</h3>
        <p style={note}>
          Overrides are stored per class, so opening a skill early for one period does not open it
          for the others, and they never modify the shared curriculum. Tap the same action again to
          clear it. {classOverrides.length} active.
        </p>
        <input
          value={skillFilter}
          onChange={(event) => setSkillFilter(event.target.value)}
          placeholder="Filter skills…"
          aria-label="Filter skills"
          style={{ ...control, width: '100%', marginBottom: 12 }}
        />
        <div style={{ maxHeight: 420, overflowY: 'auto', border: '1px solid var(--mm-border-soft)', borderRadius: 8 }}>
          {filteredSkills.map((skill) => {
            const active = overrideBySkill[skill.skillId];
            const described = describeSkill(skill.skillId);
            return (
              <div
                key={skill.skillId}
                style={{
                  padding: '11px 12px', borderBottom: '1px solid var(--mm-border-soft)',
                  background: active ? 'var(--mm-surface-tint)' : 'var(--mm-surface)',
                  display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <div style={{ minWidth: 220, flex: 1 }}>
                  <strong style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{described.shortLabel}</strong>
                  <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>{skill.title}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {OVERRIDE_ACTIONS.map((action) => (
                    <button
                      key={action} type="button" disabled={busy}
                      onClick={() => applyOverride(skill.skillId, action)}
                      style={{ ...chipButton(active?.action === action), minHeight: 36, fontSize: 'calc(12 * var(--mm-px))' }}
                      aria-pressed={active?.action === action}
                    >
                      {ACTION_LABEL[action]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {filteredSkills.length === 0 && (
            <div style={{ padding: 16, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>No skills match that filter.</div>
          )}
        </div>
      </div>

      <div style={panel}>
        <h3 aria-level={2} style={heading}>What a student in {selectedClass?.name || classId} would be offered</h3>
        <p style={note}>
          The real recommendation engine, run against this pacing and these overrides for a student
          with no history yet. This is the same answer a student in {selectedClass?.name || classId} gets on their own
          Path and in Recommended for You, so what you set here is what they will be offered.
        </p>
        <button
          type="button"
          onClick={() => setPreviewOpen((current) => !current)}
          style={{ ...chipButton(previewOpen), minHeight: 44 }}
          aria-expanded={previewOpen}
        >
          {previewOpen ? '▾ Hide preview' : '▸ Show preview'}
        </button>

        {previewOpen && (
          <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
            <div style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
              {preview.confidence.message}
            </div>
            {PREVIEW_ORDER.map((key) => {
              const rows = preview[key] || [];
              if (!rows.length) return null;
              const style = STATUS_STYLE[key] || STATUS_STYLE.available;
              return (
                <div key={key}>
                  <div style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 999, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', ...style }}>
                    {key} · {rows.length}
                  </div>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.6 }}>
                    {rows.slice(0, 6).map((row) => (
                      <li key={row.skillId}>
                        <strong>{describeSkill(row.skillId).shortLabel}</strong> — {explainForStudent(row)}
                        {row.pacingIsProvisional && <span style={{ color: 'var(--mm-text-subtle)' }}> (no calendar in use)</span>}
                      </li>
                    ))}
                    {rows.length > 6 && <li style={{ color: 'var(--mm-text-subtle)' }}>…and {rows.length - 6} more</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
