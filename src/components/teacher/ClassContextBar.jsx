import { useMemo, useState } from 'react';
import { courseLabel, courseLevelLabel, studentsInClass, unplaceableStudents } from '../../../functions/shared/classModel.mjs';
import { usePopupMenu } from '../../platform/interaction/popupMenu.js';
import { NO_CLASS_OF_YOUR_OWN } from '../../platform/teacher/teacherScreenClasses.js';

/*
 * THE CLASS THE TEACHER IS WORKING IN, STATED ONCE.
 *
 * Before this existed there were nine independent class selectors, one per
 * screen, and none of them told any other one anything. A teacher who opened
 * Period 3 in the Classes workspace, walked to the Gradebook and then to Weekly
 * Path picked Period 3 three times — and if they got one of them wrong, nothing
 * on the screen said so, because each view labelled its own selection in its own
 * corner.
 *
 * So this bar is deliberately NOT another selector. It is the statement of a
 * single piece of application state that every class-scoped view reads. Changing
 * it here changes it everywhere, which is the whole point: the organizing unit
 * of the teacher workspace is the class, not the feature.
 *
 * It addresses classes by `classId`. Period is shown because it is what a
 * teacher says out loud — "third period" — but it is display and schedule
 * information, and two classes are allowed to share one. The identity is the id.
 *
 * The list is a collapsible-dropdown listbox (platform/interaction/popupMenu.js):
 * it opens on the chosen class, the arrow keys, Home and End move between the
 * options (moving does not choose: choosing a class changes every screen),
 * Enter or Space choose, and Escape or choosing put focus back on the button.
 */

const surface = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  flexWrap: 'wrap',
  padding: '10px 14px',
  border: '1px solid var(--mm-border)',
  borderRadius: 10,
  background: 'var(--mm-surface-sunken)',
  // The class list anchors to the bar, not to the trigger: on a phone the
  // trigger sits ~100px in, and a 280px list from there ran off the screen.
  position: 'relative',
};

const chip = (background, color) => ({
  display: 'inline-block',
  padding: '3px 8px',
  borderRadius: 999,
  background,
  color,
  fontSize: 'calc(11 * var(--mm-px))',
  fontWeight: 900,
  letterSpacing: '.03em',
});

export default function ClassContextBar({
  classes = [],
  // Every class of the school: a student no roster can claim is told by all of them.
  allClasses = classes,
  // The school has classes, and this teacher teaches none of them.
  noClassOfTheirs = false,
  // Only the root administrator has an Administration screen: anyone else is told whom to ask.
  isRootAdmin = false,
  students = [],
  activeClassId = null,
  onSelectClass = null,
  // What the teacher is looking at right now, so the bar can say what the
  // selection actually governs rather than floating above the page unexplained.
  scopeLabel = '',
  // Some views genuinely operate across every class (Assignments, the Library).
  // Those pass `allowAllClasses` so "All classes" is an honest option rather
  // than an empty state.
  allowAllClasses = true,
}) {
  const [open, setOpen] = useState(false);
  const menu = usePopupMenu({ kind: 'listbox', open, onOpenChange: setOpen });

  const active = useMemo(
    () => (Array.isArray(classes) ? classes : []).filter((entry) => entry?.status !== 'archived'),
    [classes],
  );

  // Counted through the shared membership rule, not by classId alone, so an
  // unmigrated student who IS placeable by period is counted where a teacher
  // will actually find them.
  const rosterCounts = useMemo(() => Object.fromEntries(active.map((entry) => [
    entry.classId,
    studentsInClass({ students, classes: active, classId: entry.classId }).length,
  ])), [active, students]);

  const selected = active.find((entry) => entry.classId === activeClassId) || null;

  // Students whose period is served by two classes and who have no class of
  // their own. They belong to no roster, so without this they would simply stop
  // appearing and read as having left the school.
  const unplaceable = useMemo(
    () => unplaceableStudents({ students, classes: allClasses }),
    [students, allClasses],
  );

  // A teacher with one class should never be asked which class. The bar still
  // states the context — it just has nothing to offer them.
  const switchable = active.length > 1;

  const choose = (classId) => {
    const record = active.find((entry) => entry.classId === classId) || null;
    // Focus is back on the button and the list closed before the class changes.
    menu.choose(() => onSelectClass?.({ classId: record?.classId || null, classPeriod: record?.period || null }));
  };

  if (!active.length) {
    return (
      <div style={{ ...surface, color: 'var(--mm-text-muted)' }}>
        <span style={{ fontWeight: 800 }}>No classes yet.</span>
        {globalThis.__DISTRICT_SETUP_SCREENS__ && arguments[0].administersDistrict ? <span style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{noClassOfTheirs ? 'You teach no class. Your district\u2019s classes are in Administration.' : 'Create your district\u2019s first class in Administration.'}</span> : noClassOfTheirs ? <span style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{NO_CLASS_OF_YOUR_OWN}</span> : <span style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{isRootAdmin ? 'Create a class in Administration' : 'Ask your administrator to create a class'} so rosters, pacing and grades have somewhere to live.</span>}
      </div>
    );
  }

  return (
    <div style={surface}>
      <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--mm-text-muted)' }}>
        Class
      </span>

      <div>
        <button
          type="button"
          ref={menu.triggerRef}
          {...(switchable ? menu.triggerProps : null)}
          disabled={!switchable}
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 9,
            padding: '7px 12px',
            border: '1px solid var(--mm-border)',
            borderRadius: 8,
            background: 'var(--mm-surface)',
            color: 'var(--mm-text-strong)',
            fontWeight: 900,
            fontSize: 'calc(15 * var(--mm-px))',
            cursor: switchable ? 'pointer' : 'default',
          }}
        >
          <span>{selected ? (selected.name || selected.period) : 'All classes'}</span>
          {selected?.period && <span style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 600, color: 'var(--mm-text-muted)' }}>{selected.period}</span>}
          {switchable && <span aria-hidden="true" style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>▾</span>}
        </button>

        {open && (
          <ul
            {...menu.popupProps}
            role="listbox"
            aria-label="Class"
            style={{
              position: 'absolute',
              zIndex: 30,
              top: 'calc(100% + 6px)',
              left: 14,
              width: 'min(360px, calc(100% - 28px))',
              boxSizing: 'border-box',
              margin: 0,
              padding: 6,
              listStyle: 'none',
              background: 'var(--mm-surface)',
              border: '1px solid var(--mm-border)',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,.14)',
            }}
          >
            {allowAllClasses && (
              <li role="presentation">
                <button
                  type="button"
                  {...menu.itemProps}
                  aria-selected={!selected}
                  onClick={() => choose(null)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: '9px 11px',
                    border: 0, borderRadius: 7, background: !selected ? 'var(--mm-primary-soft)' : 'transparent',
                    color: 'var(--mm-text-strong)', fontWeight: 800, cursor: 'pointer',
                  }}
                >
                  All classes
                </button>
              </li>
            )}
            {active.map((entry) => (
              <li key={entry.classId} role="presentation">
                <button
                  type="button"
                  {...menu.itemProps}
                  aria-selected={entry.classId === activeClassId}
                  onClick={() => choose(entry.classId)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: '9px 11px',
                    border: 0, borderRadius: 7,
                    background: entry.classId === activeClassId ? 'var(--mm-primary-soft)' : 'transparent',
                    color: 'var(--mm-text-strong)', cursor: 'pointer',
                  }}
                >
                  <span style={{ fontWeight: 800 }}>{entry.name || entry.period}</span>
                  <span style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 1 }}>
                    {entry.period} · {courseLabel(entry.course)} · {courseLevelLabel(entry.courseLevel)} · {rosterCounts[entry.classId] || 0} student{(rosterCounts[entry.classId] || 0) === 1 ? '' : 's'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <>
          <span style={chip('var(--mm-primary-soft)', 'var(--mm-primary-text)')}>{courseLabel(selected.course)}</span>
          {selected.courseLevel === 'honors' && <span style={chip('var(--mm-accent-soft)', 'var(--mm-accent-text)')}>Honors</span>}
          <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
            {rosterCounts[selected.classId] || 0} student{(rosterCounts[selected.classId] || 0) === 1 ? '' : 's'}
          </span>
        </>
      )}

      {scopeLabel && (
        <span style={{ marginLeft: 'auto', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
          {selected ? `${scopeLabel} for this class` : `${scopeLabel} across all classes`}
        </span>
      )}

      {unplaceable.length > 0 && (
        <div style={{ flexBasis: '100%', marginTop: 2, padding: '9px 11px', borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
          <strong>{unplaceable.length} student{unplaceable.length === 1 ? ' is' : 's are'} not on any class roster.</strong>{' '}
          Their class period is used by more than one class, so MathMaster cannot tell which one they belong to.{' '}
          {isRootAdmin ? 'Give them a class in Administration' : 'Ask your administrator to give them a class'} and they will appear again.
        </div>
      )}
    </div>
  );
}
