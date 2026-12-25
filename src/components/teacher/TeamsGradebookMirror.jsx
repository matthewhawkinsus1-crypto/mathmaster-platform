import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildTeamsMirrorView, mirrorCellText, PRACTICE_PASS_GRADE_CHOICES, PRACTICE_PASS_LIMIT_CHOICES, practicePassLimitLabel,
  practicePassSavedText, practicePassSetting, routeSavedText, selectionToSave, TEAMS_EXTRA_CREDIT_EXPLAINED, TEAMS_EXTRA_CREDIT_OFF_NOTE, teamsRouteChoices,
} from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import {
  addMakeupOption, buildTeamsCopyView, buildTeamsMakeupRows, changeMakeupOption, changeMakeupOptionPart, makeupAlsoFor, makeupCapOf, makeupChoiceOptions, makeupPartOf,
  makeupCountsOnItsOwn, makeupMixedRefusal, makeupNeedChoices, makeupNeedOf, makeupRuleSummary, makeupRuleToSave, makeupSavedText, setMakeupNeed,
  TEAMS_MAKEUP_DEFAULT_CAP, TEAMS_MAKEUP_EFFECT_CHOICES, TEAMS_MAKEUP_MAX_OPTIONS, TEAMS_MAKEUP_NEED_ALL, teamsMakeupParts,
} from '../../platform/gradeTransfer/teamsGradebookCopyView.js';
import { getTeamsSyncMirror, setTeamsSyncMakeupRule, setTeamsSyncPracticePass, setTeamsSyncRoute, setTeamsSyncSelection, setTeamsSyncSendOnce } from '../../platform/gradeTransfer/teamsSyncStore.js';
import { relativeTime } from '../../platform/gradeTransfer/teamsSyncPanelModel.js';
import { sameTransferValue } from '../../platform/gradeTransfer/gradeTransferUnitsJob.js';
import './gradeExport.css';

// The routing screen ships in this chunk (TeamsSyncClassCard lazy-loads it
// from here): it shares this chunk's make-up and copy models, and a chunk of
// its own split a module the student's first load uses into a file of its
// own (first-load budget, 2026-12-05).
export { default as TeamsRoutingScreen } from './TeamsRoutingScreen.jsx';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

/*
 * THE TEAMS GRADEBOOK MIRROR, inside one class of Grade Export's "Automatic
 * TEAMS sync" (owner 2026-11-30): each lesson's place in TEAMS, what a sync
 * would send, which lessons to send, and the gradebook as TEAMS has it and as
 * a sync would leave it. First, the whole TEAMS gradebook (owner 2026-12-02):
 * every assignment, the teacher's own too, and TEAMS's average.
 *
 * It shows the last reading (a Preview or a sync in the extension). It never
 * touches TEAMS: choosing lessons only changes what the next sync sends. It
 * loads when opened, and is its own chunk (TeamsSyncPanel lazy-loads it).
 */
const GRID_MODES = [
  { id: 'after', label: 'After a sync' },
  { id: 'teams', label: 'In TEAMS now' },
  { id: 'changes', label: 'Changes only' },
];

// The words stay beside their box on a phone, and wrap there.
const labelStyle = { gap: 6, flexWrap: 'nowrap' };
const SOURCE_WORDS = { created: 'MathMaster', matched: 'MathMaster (your assignment)' };

/*
 * The whole TEAMS gradebook, as TEAMS had it (teamsGradebookCopyView.js):
 * every assignment, including the teacher's own, every grade, and TEAMS's
 * own average, which is the grade that counts.
 */
export const TeamsGradebookCopy = memo(function TeamsGradebookCopy({ section, className }) {
  if (!section.read) {
    return (
      <div role="status" className="tw-notice tw-small" data-tone="warning">
        {section.tooLarge ? `TEAMS ${section.sectionRef} has too many grades to keep a copy of.` : `TEAMS ${section.sectionRef}: no copy yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.`}
      </div>
    );
  }
  const { counts } = section;
  return (
    <div className="tw-stack" style={{ gap: 4, minWidth: 0 }} data-teams-gradebook-copy={section.sectionRef}>
      <span className="tw-small tw-strong">
        TEAMS {section.sectionRef}{section.markingPeriod ? `, marking period ${section.markingPeriod}` : ''}: {counts.students} student{counts.students === 1 ? '' : 's'}, {section.columns.length} assignment{section.columns.length === 1 ? '' : 's'} ({counts.created + counts.matched} from MathMaster, {counts.teams} only in TEAMS)
      </span>
      {!section.averagesRead && (
        <span className="tw-small tw-muted">TEAMS's averages were not read. Update the MathMaster TEAMS extension to 0.5.2 and press Preview.</span>
      )}
      {counts.notInMathMaster > 0 && (
        <span className="tw-small tw-muted">{counts.notInMathMaster} student{counts.notInMathMaster === 1 ? ' is' : 's are'} in TEAMS but not in this MathMaster class (listed last, by district ID).</span>
      )}
      <div tabIndex={0} role="region" className="tw-teams-grid" aria-label={`Whole TEAMS gradebook ${section.sectionRef} for ${className}`}>
        <table>
          <caption className="tw-sr-only">Every TEAMS assignment and grade by student, and the TEAMS average, as TEAMS had them.</caption>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col" className="tw-teams-grid__strong" title="TEAMS's own average for this marking period">TEAMS average</th>
              {section.columns.map((column) => (
                <th key={column.id} scope="col" title={[column.category, column.due && `due ${column.due}`, column.count === 0 && 'not counted (#Count 0)', column.extraCredit && 'Extra Credit Only: Y', column.lesson && `lesson: ${column.lesson}`].filter(Boolean).join(', ')}>
                  {column.name}
                  <span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 400 }}>
                    {[column.category, column.due].filter(Boolean).join(' · ')}{column.count === 0 ? ' · not counted' : ''}{column.extraCredit ? ' · extra credit' : ''}
                  </span>
                  {SOURCE_WORDS[column.source] && (
                    <span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-accent-text)', fontWeight: 400 }}>{SOURCE_WORDS[column.source]}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.sis}>
                <th scope="row">{row.label}</th>
                <td className="tw-teams-grid__strong">{row.average || (section.averagesRead ? '—' : '')}</td>
                {row.cells.map((value, index) => (
                  <td key={section.columns[index].id}>{value || '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

/*
 * Make-ups for low grades (owner 2026-12-02: below 70, Daily or Test): the
 * MathMaster assignment that makes up each TEAMS assignment, chosen once for
 * that assignment in every linked section of the class.
 */
const NO_PENDING = Object.freeze({});
const noChoice = () => {};

const noParts = () => [];
const neverCounts = () => false;

// One TEAMS assignment's make-up: the work, and what it does (a link only, or
// raise the grade up to a cap). `pending` is a choice the server has not
// answered yet: it is shown at once, and the controls stay usable.
//
// SEVERAL OPTIONS (phase 3): "Add another option" lists more work, and "How
// many are needed" says any one, any N, or all of them. Each rule ends in one
// line saying what it does, and a make-up used by other TEAMS assignments
// says which ("Also makes up: …").
const noAlso = Object.freeze([]);
const MakeupRow = memo(function MakeupRow({ row, assignments, disabled, pending, onChoose, partsFor = noParts, countsOnItsOwn = neverCounts, also = noAlso }) {
  const [adding, setAdding] = useState(false);
  const waiting = pending !== undefined;
  const mixed = !waiting && row.current === 'mixed';
  const shown = waiting ? pending : (row.current && row.current !== 'mixed' ? row.current : null);
  const assignmentId = shown?.assignmentId || '';
  const options = makeupChoiceOptions(shown);
  const several = options.length > 1;
  // A new make-up starts as "Raise the grade" (owner 2026-12-03); one saved
  // before make-up rules is a link.
  const effect = shown?.effect === 'link' ? 'link' : 'raise';
  const cap = makeupCapOf(shown?.cap) ?? TEAMS_MAKEUP_DEFAULT_CAP;
  const raising = Boolean(assignmentId) && effect === 'raise';
  const need = several ? makeupNeedOf(shown?.need, options.length) : 1;
  const choose = (change) => onChoose(row, { ...shown, assignmentId, effect, cap, section: options[0]?.section || '', ...change });
  const chooseCap = (typed) => {
    const next = makeupCapOf(typed);
    if (next !== null && next !== cap) choose({ cap: next });
  };
  const titleOf = (id) => assignments.find((entry) => entry.id === id)?.title || '';
  const named = (option) => option.title || titleOf(option.assignmentId) || 'An assignment no longer listed';
  const summary = assignmentId ? makeupRuleSummary({ name: row.name, choice: { ...shown, effect, cap }, titleOf }) : '';
  const workSelect = (option, index) => {
    const parts = partsFor(option.assignmentId);
    const label = index === 0 ? undefined : `Option ${index + 1} for ${row.name}`;
    return (
      <div key={`${index}:${option.assignmentId}`} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }} data-teams-makeup-option={index + 1}>
        {index > 0 && <span className="tw-muted" style={{ flex: '0 0 auto' }}>{need === 1 ? 'or' : 'and'}</span>}
        <select
          id={index === 0 ? `makeup-${row.key}` : undefined}
          aria-label={label}
          className="tw-input"
          style={{ flex: '1 1 220px', minWidth: 0, maxWidth: '100%' }}
          disabled={disabled}
          value={index === 0 && mixed ? '__mixed' : option.assignmentId}
          data-saving={waiting || undefined}
          onChange={(event) => {
            const id = event.target.value;
            // "No make-up" on the first clears the make-up: every option.
            if (index === 0 && !id) { onChoose(row, null); return; }
            onChoose(row, changeMakeupOption(shown, index, id, partsFor(id)));
          }}
        >
          {index === 0 && mixed && <option value="__mixed" disabled>Different in each section</option>}
          {index === 0 && <option value="">No make-up</option>}
          {option.assignmentId && !assignments.some((entry) => entry.id === option.assignmentId) && (
            <option value={option.assignmentId}>{named(option)}</option>
          )}
          {assignments.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
        {raising && parts.length > 1 && (
          <select className="tw-input" style={{ flex: '0 1 150px', minWidth: 0, maxWidth: '100%' }} aria-label={several ? `Which part of option ${index + 1} counts for ${row.name}` : `Which part of the make-up counts for ${row.name}`} disabled={disabled} value={option.section} onChange={(event) => onChoose(row, changeMakeupOptionPart(shown, index, event.target.value))}>
            {!parts.some((part) => part.section === option.section) && <option value={option.section}>Choose a part</option>}
            {parts.map((part) => <option key={part.section} value={part.section}>{part.label}</option>)}
          </select>
        )}
        {several && (
          <button type="button" className="tw-btn tw-btn--sm" disabled={disabled} aria-label={`Remove ${named(option)} from the make-up for ${row.name}`} onClick={() => onChoose(row, changeMakeupOption(shown, index, '', []))}>
            Remove
          </button>
        )}
      </div>
    );
  };
  // What the make-up does and its cap: beside the work with one option, under the options with several.
  const effectAndCap = (
    <>
        {assignmentId && (
          <select className="tw-input" style={{ flex: '0 1 170px', minWidth: 0, maxWidth: '100%' }} aria-label={`What the make-up does for ${row.name}`} disabled={disabled} value={effect} onChange={(event) => choose({ effect: event.target.value })}>
            {TEAMS_MAKEUP_EFFECT_CHOICES.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
        )}
        {raising && (
          <label className="tw-row" style={{ gap: 6, flexWrap: 'nowrap' }}>
            Highest grade it can give
            <input
              key={cap}
              type="number"
              className="tw-input"
              style={{ width: 76 }}
              min={1}
              max={100}
              step={1}
              inputMode="numeric"
              defaultValue={cap}
              disabled={disabled}
              onBlur={(event) => chooseCap(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') chooseCap(event.currentTarget.value); }}
            />
          </label>
        )}
    </>
  );
  const partOf = (option) => makeupPartOf(partsFor(option.assignmentId), option.section);
  const noGrades = raising ? options.filter((option) => !partsFor(option.assignmentId).some((part) => part.section === partOf(option))) : [];
  const twice = raising ? options.filter((option) => countsOnItsOwn(option.assignmentId, partOf(option))) : [];
  return (
    <li className="tw-small tw-stack" style={{ gap: 4, minWidth: 0 }} data-teams-makeup-effect={assignmentId ? effect : undefined} data-teams-makeup-need={several ? String(need) : undefined}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }}>
        <label htmlFor={`makeup-${row.key}`} style={{ flex: '1 1 220px', minWidth: 0, overflowWrap: 'anywhere' }}>
          <span className="tw-strong">{row.name}</span>
          <span className="tw-muted"> · {[row.category, row.due && `due ${row.due}`, row.mathmaster ? 'MathMaster' : 'in TEAMS only'].filter(Boolean).join(' · ')}</span>
        </label>
        {workSelect(options[0] || { assignmentId: '', section: '' }, 0)}
        {!several && effectAndCap}
      </div>
      {options.slice(1).map((option, index) => workSelect(option, index + 1))}
      {assignmentId && !mixed && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }}>
          {several && effectAndCap}
          {several && (
            <label className="tw-row" style={{ gap: 6, flexWrap: 'wrap' }}>
              How many are needed
              <select className="tw-input" style={{ minWidth: 0, maxWidth: '100%' }} disabled={disabled} value={String(need)} data-teams-makeup-need-choice onChange={(event) => onChoose(row, setMakeupNeed(shown, event.target.value))}>
                {makeupNeedChoices(options.length).map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
              </select>
            </label>
          )}
          {adding ? (
            <select
              className="tw-input"
              style={{ flex: '1 1 220px', minWidth: 0, maxWidth: '100%' }}
              aria-label={`Another option for ${row.name}`}
              disabled={disabled}
              value=""
              autoFocus
              onBlur={() => setAdding(false)}
              onChange={(event) => {
                setAdding(false);
                if (event.target.value) onChoose(row, addMakeupOption(shown, event.target.value, partsFor(event.target.value)));
              }}
            >
              <option value="">Choose another option</option>
              {assignments.filter((entry) => !options.some((option) => option.assignmentId === entry.id)).map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
            </select>
          ) : options.length < TEAMS_MAKEUP_MAX_OPTIONS && assignments.some((entry) => !options.some((option) => option.assignmentId === entry.id)) && (
            <button type="button" className="tw-btn tw-btn--sm" disabled={disabled} data-teams-makeup-add onClick={() => setAdding(true)}>
              Add another option
            </button>
          )}
        </div>
      )}
      {summary && !mixed && <span className="tw-strong" data-teams-makeup-summary>{summary}</span>}
      {also.length > 0 && !mixed && (
        <span className="tw-muted" data-teams-makeup-also>Also makes up: {also.join(', ')}. Each is raised on its own, so one make-up can raise all of them.</span>
      )}
      {mixed && <span className="tw-muted">The sections have different make-ups. Choose one here to give every section the same. A grade is raised only when every section has the same make-up.</span>}
      {mixed && (
        <ul className="tw-small" style={{ margin: 0, paddingLeft: 18, minWidth: 0 }} data-teams-makeup-stored>
          {(row.stored || []).map((entry) => {
            const severalStored = makeupChoiceOptions(entry.choice).length > 1;
            return (
              <li key={`${entry.sectionRef}|${entry.columnId}`} style={{ overflowWrap: 'anywhere' }} data-teams-makeup-stored-several={severalStored || undefined}>
                TEAMS {entry.sectionRef}: {entry.choice ? makeupRuleSummary({ name: row.name, choice: entry.choice, titleOf }) : 'No make-up.'}
                {severalStored && (
                  <>
                    {' '}
                    <button type="button" className="tw-btn tw-btn--sm" disabled={disabled} data-teams-makeup-use-everywhere onClick={() => onChoose(row, entry.choice)}>
                      Use this in every section
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {raising && (
        <span className="tw-muted" data-teams-makeup-raise-note>
          {several
            ? `When a student has finished ${need === TEAMS_MAKEUP_NEED_ALL ? 'every option' : need === 1 ? 'one option' : `${need} options`} and ${need === 1 ? 'it has' : 'they have'} closed, the next sync raises their grade here, up to ${cap}. An option under integrity review does not count until you close the review. It never lowers a grade, and a grade it has raised stays raised if you change this later.`
            : `When a student finishes this make-up and it closes, the next sync raises their grade here to their make-up score, up to ${cap}. It never lowers a grade, and a grade it has raised stays raised if you change this later.`}
          {row.mathmaster ? ' A student who turned nothing in counts as 0.' : ' This assignment is only in TEAMS, so only a grade already there is raised: a blank stays blank.'}
        </span>
      )}
      {noGrades.length > 0 && (
        <span className="tw-notice tw-small" data-tone="warning" role="status">
          {several ? `${noGrades.map(named).join(', ')} ${noGrades.length === 1 ? 'has' : 'have'} no grades to send yet, so ${noGrades.length === 1 ? 'it counts' : 'they count'} for nothing until ${noGrades.length === 1 ? 'it does' : 'they do'}.` : 'This make-up has no grades to send yet, so it raises nothing until it does.'}
        </span>
      )}
      {twice.length > 0 && (
        <span className="tw-notice tw-small" data-tone="warning" role="status" data-teams-makeup-twice>
          {several ? `${twice.map(named).join(', ')} also ${twice.length === 1 ? 'counts' : 'count'} in TEAMS as ${twice.length === 1 ? 'its own grade' : 'their own grades'}, so the same work helps a student twice.` : 'This make-up also counts in TEAMS as its own grade, so the same work helps a student twice.'} To stop that, set it to Not sent or #Count 0 in the lesson list below.
        </span>
      )}
    </li>
  );
});

export const TeamsMakeupList = memo(function TeamsMakeupList({ rows = [], assignments = [], saving = false, pending = NO_PENDING, onChoose = noChoice, partsFor = noParts, countsOnItsOwn = neverCounts }) {
  // One make-up for several TEAMS assignments: each row names the others.
  const also = useMemo(() => makeupAlsoFor(rows), [rows]);
  if (!rows.length) return null;
  return (
    <section className="tw-stack" style={{ gap: 6, minWidth: 0 }} aria-label="Make-ups for TEAMS grades below 70" data-teams-makeups>
      <h4 className="tw-small tw-strong" style={{ margin: 0 }}>Make-ups for grades below 70</h4>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        Choose the MathMaster assignment that makes up each TEAMS assignment, Daily or Test, yours too. A student below 70 on it is sent there once their TEAMS grades are on their own screen.
        Then choose what it does. Raise the grade: a finished make-up raises the student's grade, up to the highest grade you set (70 unless you change it). Link only: students get the link and no grade changes.
        Add another option to give students a choice, or to ask for more than one: any one counts the best score, any 2 the average of the best 2, and all of them the average of every one.
      </p>
      {!assignments.length && <p className="tw-small" style={{ margin: 0 }}>This class has no MathMaster assignments to choose yet.</p>}
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
        {rows.map((row) => (
          <MakeupRow key={row.key} row={row} assignments={assignments} disabled={saving || !assignments.length} pending={pending[row.key]} onChoose={onChoose} partsFor={partsFor} countsOnItsOwn={countsOnItsOwn} also={also[row.key] || noAlso} />
        ))}
      </ul>
    </section>
  );
});

// One lesson section's line. Drawn again only when its own state changes: a
// tick in one box used to draw every line and every grade of the class.
export const MirrorLesson = memo(function MirrorLesson({ lesson, route, choosing, checked, saving, sendingOnce, actions, extraCreditWrites = true }) {
  // `route` is the teacher's choice as just made; `lesson.route` as saved.
  const notSent = route === 'none';
  return (
    <li data-teams-mirror-lesson={lesson.targetKey} data-teams-route={route || 'counted'} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }}>
      {choosing && lesson.current && !notSent && (
        <input type="checkbox" aria-label={`Sync ${lesson.name}`} checked={checked} disabled={saving} onChange={() => actions.toggle(lesson.targetKey)} />
      )}
      <span className="tw-strong" style={{ flex: '1 1 220px', minWidth: 0, overflowWrap: 'anywhere' }}>{lesson.name}</span>
      <span className="tw-pill" data-tone={lesson.tone}>{lesson.text}</span>
      {lesson.category && <span className="tw-pill" data-tone="neutral" data-teams-category={lesson.category} title="Daily or Test in TEAMS. Change it in the routing screen.">{lesson.category}</span>}
      {lesson.changedSince > 0 && <span className="tw-pill" data-tone="warning">{lesson.changedSince} changed since</span>}
      {route === 'zero' && lesson.own && <span className="tw-pill" data-tone="neutral">Your own TEAMS assignment: its #Count and name stay as you set them</span>}
      {route === 'extra' && lesson.own && <span className="tw-pill" data-tone="neutral" data-teams-extra-own>Your own TEAMS assignment: its Extra Credit Only stays as you set it{lesson.extraCreditInTeams ? ` (${lesson.extraCreditInTeams})` : ''}</span>}
      {route === 'extra' && !lesson.own && lesson.extraCreditInTeams === 'Y' && <span className="tw-pill" data-tone="success" data-teams-extra-set>Extra Credit Only: Y in TEAMS</span>}
      {lesson.current && !lesson.removal && (
        <select className="tw-input" style={{ flex: '0 1 220px', minWidth: 0, maxWidth: '100%' }} aria-label={`How ${lesson.name} goes to TEAMS`} value={route} disabled={saving} onChange={(event) => actions.setRoute(lesson.targetKey, event.target.value)}>
          {teamsRouteChoices(extraCreditWrites).map((choice) => <option key={choice.value} value={choice.value} disabled={choice.disabled}>{choice.label}</option>)}
        </select>
      )}
      {lesson.current && !lesson.removal && !notSent && (
        <button type="button" className="tw-btn tw-btn--sm" aria-label={`Send ${lesson.name} now, this once`} disabled={saving || sendingOnce} onClick={() => actions.sendOnce(lesson.targetKey)}>
          {sendingOnce ? 'Sending next sync' : 'Send this one now'}
        </button>
      )}
      {choosing && lesson.current && !lesson.removal && !notSent && (
        <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => actions.syncOnly(lesson.targetKey)}>Sync only this</button>
      )}
    </li>
  );
});

// One TEAMS section's grades by student and lesson: the largest thing on the
// screen (every student by every lesson section), drawn again only when the
// grades or what they show change.
const MirrorGrid = memo(function MirrorGrid({ section, grid, className }) {
  return (
    <div className="tw-stack" style={{ gap: 4, minWidth: 0 }}>
      <span className="tw-small tw-strong">TEAMS {section.sectionRef}</span>
      <div tabIndex={0} role="region" className="tw-teams-grid" aria-label={`TEAMS ${section.sectionRef} gradebook for ${className}`}>
        <table>
          <caption className="tw-sr-only">Grades by student and lesson. Each cell says what TEAMS has or will have.</caption>
          <thead>
            <tr>
              <th scope="col">Student</th>
              {section.columns.map((column) => (
                <th key={column.targetKey} scope="col" title={column.inTeams ? `In TEAMS as ${column.teamsName}${column.own ? ' (your own)' : ''}` : 'Not in TEAMS'}>
                  {column.name}{column.inTeams ? '' : ' (not in TEAMS)'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.sis}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, index) => (
                  <td key={section.columns[index].targetKey} title={cell ? cell.words : ''}>
                    {mirrorCellText(cell, grid) || (grid === 'changes' ? '' : '—')}
                    {cell && grid !== 'teams' && cell.mark !== 'ok' && (grid !== 'changes' || mirrorCellText(cell, 'changes')) && (
                      <span className="tw-teams-grid__mark" data-mark={cell.mark}>{cell.mark}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

/*
 * THE PRACTICE PASS IN TEAMS (owner 2026-12-04): what a used pass gives in
 * TEAMS for this class (100, or excused as before), and how many a student
 * may use in a marking period. Saved at once, one choice at a time; the next
 * time grades are sent applies it (setTeamsSyncPracticePass). Nothing here
 * touches TEAMS.
 */
function TeamsPracticePassSetting({ classId, className, state, onSaved }) {
  const shown = practicePassSetting(state);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const save = async (change) => {
    setSaving(true);
    setNotice(null);
    try {
      const result = await setTeamsSyncPracticePass({ classId, ...change });
      onSaved(result.practicePass || null);
      setNotice({ tone: 'success', text: practicePassSavedText(className, result.practicePass) });
    } catch (failure) {
      setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} Practice Passes work in ${className} as they did before.` });
    } finally {
      setSaving(false);
    }
  };
  return (
    <fieldset className="tw-stack" style={{ gap: 8, border: '1px solid var(--mm-tint-border)', borderRadius: 8, padding: 10, minWidth: 0 }} data-teams-practice-pass={classId}>
      <legend className="tw-small tw-strong">Practice Passes in {className}</legend>
      <label className="tw-row tw-small" style={{ gap: 6, flexWrap: 'wrap' }}>
        A used Practice Pass gives
        <select className="tw-input" style={{ flex: '0 1 280px', minWidth: 0, maxWidth: '100%' }} value={shown.grade} disabled={saving} onChange={(event) => save({ grade: event.target.value })}>
          {PRACTICE_PASS_GRADE_CHOICES.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
        </select>
      </label>
      <label className="tw-row tw-small" style={{ gap: 6, flexWrap: 'wrap' }}>
        Passes a student may use
        <select className="tw-input" style={{ flex: '0 1 280px', minWidth: 0, maxWidth: '100%' }} value={String(shown.limit)} disabled={saving} onChange={(event) => save({ limit: Number(event.target.value) })}>
          {[...new Set([...PRACTICE_PASS_LIMIT_CHOICES, shown.limit])].map((limit) => <option key={limit} value={String(limit)}>{practicePassLimitLabel(limit)}</option>)}
        </select>
      </label>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        With 100, a student who used a pass gets 100 on that Practice in TEAMS once the lesson closes, on lessons of this marking period. While the lesson is open the Practice stays excused. MathMaster and Google Classroom still show the Practice as excused. A zero you confirmed for integrity stays, and a pass on work you are reviewing waits. A grade you set on that Practice, or on the whole assignment, after the 100 replaces it. To take back one pass, undo it in the student's Rewards.
      </p>
      <div role="status" className={notice ? 'tw-notice' : 'tw-sr-only'} data-tone={notice?.tone}>{notice?.text}</div>
    </fieldset>
  );
}

export default function TeamsGradebookMirror({ classId, className = 'this class', buildTargets, labelFor, studentIdFor = () => '', makeupOptionsFor = () => [], onSaved = () => {}, extraCreditWrites = true }) {
  const [loaded, setLoaded] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('all');
  const [checked, setChecked] = useState(() => new Set());
  const [grid, setGrid] = useState('after');
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  // Make-ups chosen that the server has not answered yet, by list row: each
  // is shown at once, and the server's answer (or its refusal) settles it.
  const [pendingMakeups, setPendingMakeups] = useState({});
  const makeupQueue = useRef(Promise.resolve());
  // The same for how a lesson goes to TEAMS (Counted, #Count 0, Not sent).
  const [pendingRoutes, setPendingRoutes] = useState({});
  const routeQueue = useRef(Promise.resolve());

  const load = async ({ keepChoice = false } = {}) => {
    try {
      const value = await getTeamsSyncMirror({ classId });
      setLoaded(value);
      if (!keepChoice) {
        setMode(value.selection?.mode === 'chosen' ? 'chosen' : 'all');
        setChecked(new Set(value.selection?.targetKeys || []));
      }
      setError('');
    } catch (failure) {
      setError(`The TEAMS gradebook could not load: ${teacherErrorSentence(failure)}`);
    }
  };
  // Opening it reads it once; Refresh reads it again after a Preview or a sync.
  useEffect(() => { load(); }, [classId]); // eslint-disable-line react-hooks/exhaustive-deps

  // TEAMS is as last read; MathMaster is as it is now, so a grade changed while
  // this is open is counted at once (buildTargets changes with its inputs).
  // Each part below is built from the part of the reading it shows, so saving
  // a make-up or a choice of lessons does not build the grades again. The
  // grades themselves (every student by every assignment, twice) are drawn
  // after the click that asked for them, a little at a time: until they are
  // there this says "Loading…", and the screen still answers.
  const sections = useDeferredValue(loaded?.sections);
  const targets = useMemo(() => buildTargets(classId) || [], [sections, classId, buildTargets]); // eslint-disable-line react-hooks/exhaustive-deps
  const selection = selectionToSave({ mode, checked });
  // The tick and the button answer first; the lines and grades they change
  // follow, as soon as the browser is free.
  const shownMode = useDeferredValue(mode);
  const shownChecked = useDeferredValue(checked);
  const routes = loaded?.routes;
  const view = useMemo(
    () => (sections ? buildTeamsMirrorView({ sections, selection: selectionToSave({ mode: shownMode, checked: shownChecked }), routes, targets, labelFor, categories: loaded?.categories }) : null),
    [sections, shownMode, shownChecked, routes, targets, loaded?.categories], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shownGrid = useDeferredValue(grid);

  const copies = useMemo(
    () => (sections ? buildTeamsCopyView({ sections, targets, studentIdFor, labelFor }) : []),
    [sections, targets], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const makeups = loaded?.makeups;
  const makeupRules = loaded?.makeupRules;
  // A row whose make-up did not change keeps its object, so saving one
  // make-up draws one row, not every row's whole list of assignments.
  const lastMakeupRows = useRef(new Map());
  const makeupRows = useMemo(() => {
    const rows = buildTeamsMakeupRows({ copies, makeups: makeups || {}, makeupRules: makeupRules || {} }).map((row) => {
      const before = lastMakeupRows.current.get(row.key);
      return before && sameTransferValue(before, row) ? before : row;
    });
    lastMakeupRows.current = new Map(rows.map((row) => [row.key, row]));
    return rows;
  }, [copies, makeups, makeupRules]);
  const makeupOptions = useMemo(() => makeupOptionsFor(classId) || [], [classId, makeupOptionsFor]);
  // The parts of a make-up that have grades to give, and whether it also
  // counts in TEAMS on its own (the same work would then help twice).
  const makeupPartsFor = useCallback((assignmentId) => teamsMakeupParts(targets, classId, assignmentId), [targets, classId]);
  const savedSelection = loaded?.selection;
  const makeupCountsTwice = useCallback(
    (assignmentId, section) => makeupCountsOnItsOwn({ targets, routes, selection: savedSelection, classId, assignmentId, section }),
    [targets, routes, savedSelection, classId],
  );

  // Choosing a make-up: shown at once, saved one at a time in the order
  // chosen. A choice the server refuses goes back to what it was, and the
  // notice says which and why.
  // `choice`: { assignmentId, effect, cap, section[, options, need] }, or null for no make-up.
  const chooseMakeup = useCallback((row, choice) => {
    const chosen = choice && choice.assignmentId ? choice : null;
    // A row whose sections differ never replaces a several-option rule it does not show.
    const refused = makeupMixedRefusal(row, chosen);
    if (refused) { setNotice({ tone: 'danger', text: refused }); return; }
    setPendingMakeups((current) => ({ ...current, [row.key]: chosen }));
    setNotice(null);
    const save = async () => {
      try {
        const result = await setTeamsSyncMakeupRule({ classId, columns: row.columns, rule: makeupRuleToSave(chosen) });
        setLoaded((current) => ({ ...current, makeups: result.makeups || {}, makeupRules: result.makeupRules || {} }));
        const titleOf = (id) => makeupOptions.find((entry) => entry.id === id)?.title || '';
        const title = chosen ? titleOf(chosen.assignmentId) : '';
        setNotice({ tone: 'success', text: makeupSavedText({ name: row.name, title, choice: chosen, titleOf }) });
      } catch (failure) {
        setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} The make-up for ${row.name} is as it was.` });
      } finally {
        // Unless a newer choice for the same assignment is waiting.
        setPendingMakeups((current) => {
          if (current[row.key] !== chosen) return current;
          const { [row.key]: _settled, ...rest } = current;
          return rest;
        });
      }
    };
    makeupQueue.current = makeupQueue.current.then(save, save);
  }, [classId, makeupOptions]);

  // How one lesson goes to TEAMS: shown at once, saved one at a time in the
  // order chosen. One the server refuses goes back to what it was.
  const setRoute = (targetKey, post) => {
    const name = view?.lessons.find((lesson) => lesson.targetKey === targetKey)?.name || 'That lesson';
    // The server refuses it as well (applyTeamsRouteRequest).
    if (post === 'extra' && extraCreditWrites === false) { setNotice({ tone: 'danger', text: `Not saved: ${TEAMS_EXTRA_CREDIT_OFF_NOTE} ${name} goes to TEAMS as it did before.` }); return; }
    setPendingRoutes((current) => ({ ...current, [targetKey]: post }));
    setNotice(null);
    const saveRoute = async () => {
      try {
        const result = await setTeamsSyncRoute({ classId, targetKey, post: post || null });
        setLoaded((current) => ({ ...current, routes: result.routes || {} }));
        setNotice({ tone: 'success', text: routeSavedText(name, post) });
        onSaved();
      } catch (failure) {
        setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} ${name} goes to TEAMS as it did before.` });
      } finally {
        setPendingRoutes((current) => {
          if (current[targetKey] !== post) return current;
          const { [targetKey]: _settled, ...rest } = current;
          return rest;
        });
      }
    };
    routeQueue.current = routeQueue.current.then(saveRoute, saveRoute);
  };
  const toggle = (targetKey) => setChecked((current) => {
    const next = new Set(current);
    if (next.has(targetKey)) next.delete(targetKey); else next.add(targetKey);
    return next;
  });
  const save = async (next = selection) => {
    setSaving(true);
    try {
      const result = await setTeamsSyncSelection({ classId, ...next });
      setLoaded((current) => ({ ...current, selection: result.selection }));
      setNotice({ tone: 'success', text: result.selection.mode === 'chosen'
        ? `Saved. The next sync sends only the ${result.selection.targetKeys.length} lesson${result.selection.targetKeys.length === 1 ? '' : 's'} you checked. Press Sync in the extension to send ${result.selection.targetKeys.length === 1 ? 'it' : 'them'}.`
        : 'Saved. The next sync sends every lesson.' });
      onSaved();
    } catch (failure) {
      setNotice({ tone: 'danger', text: teacherErrorSentence(failure, 'The choice of lessons was not saved. Try again.') });
    } finally {
      setSaving(false);
    }
  };
  // "Send this one now": the next sync only; the saved choice stays.
  const sendOnce = async (targetKey) => {
    setSaving(true);
    try {
      const result = await setTeamsSyncSendOnce({ classId, targetKey });
      setLoaded((current) => ({ ...current, sendOnce: result.sendOnce || null }));
      const name = view.lessons.find((lesson) => lesson.targetKey === targetKey)?.name || 'that lesson';
      setNotice({ tone: 'success', text: targetKey
        ? `Saved. The next sync sends only ${name}, then your choice of lessons applies again. Press Sync in the extension to send it now.`
        : 'Cancelled. The next sync sends what you chose to sync.' });
      onSaved();
    } catch (failure) {
      setNotice({ tone: 'danger', text: teacherErrorSentence(failure, 'The choice of lessons was not saved. Try again.') });
    } finally {
      setSaving(false);
    }
  };
  const syncOnly = (targetKey) => { setMode('chosen'); setChecked(new Set([targetKey])); save({ mode: 'chosen', targetKeys: [targetKey] }); };

  // The lines' buttons: the same functions for as long as this is open (MirrorLesson).
  const lessonHandlers = useRef({});
  const lessonActions = useMemo(() => ({
    toggle: (targetKey) => lessonHandlers.current.toggle(targetKey),
    sendOnce: (targetKey) => lessonHandlers.current.sendOnce(targetKey),
    syncOnly: (targetKey) => lessonHandlers.current.syncOnly(targetKey),
    setRoute: (targetKey, post) => lessonHandlers.current.setRoute(targetKey, post),
  }), []);
  useEffect(() => { lessonHandlers.current = { toggle, sendOnce, syncOnly, setRoute }; });

  if (error && !loaded) return <div role="alert" className="tw-notice" data-tone="danger">{error}</div>;
  if (!loaded || !view) return <div role="status" className="tw-small tw-muted">Loading the TEAMS gradebook…</div>;

  const saved = loaded.selection || { mode: 'all', targetKeys: [] };
  const unsaved = saved.mode !== selection.mode || [...(saved.targetKeys || [])].sort().join('|') !== [...selection.targetKeys].sort().join('|');
  const pendingOnce = loaded.sendOnce?.targetKey ? (view.lessons.find((lesson) => lesson.targetKey === loaded.sendOnce.targetKey)?.name || 'one lesson') : '';
  const lessons = view.lessons.filter((lesson) => lesson.current || lesson.inTeams);
  // A saved choice may name a lesson no longer in this marking period: it is
  // kept, and not counted among the lessons listed here.
  // A lesson that is not sent has no box to check: a sync skips it.
  const routeShown = (lesson) => (Object.prototype.hasOwnProperty.call(pendingRoutes, lesson.targetKey) ? pendingRoutes[lesson.targetKey] : lesson.route);
  const listed = lessons.filter((lesson) => lesson.current && routeShown(lesson) !== 'none');
  const checkedCount = listed.filter((lesson) => checked.has(lesson.targetKey)).length;
  const shownLessons = onlyChanges ? lessons.filter((lesson) => ['toSend', 'decide'].includes(lesson.state)) : lessons;

  return (
    <div className="tw-stack" style={{ gap: 10, marginTop: 6 }} data-teams-gradebook-mirror={classId}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        {view.read
          ? `As TEAMS was read ${relativeTime(view.readAt)}. Press Preview (or Sync) in the extension to read it again.`
          : 'TEAMS has not been read for this class yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.'}
        {view.changedSince > 0 && ` ${view.changedSince} grade${view.changedSince === 1 ? ' has' : 's have'} changed in MathMaster since, so a Preview will show ${view.changedSince === 1 ? 'it' : 'them'}.`}
      </p>
      <section className="tw-stack" style={{ gap: 8, minWidth: 0 }} aria-label={`The whole TEAMS gradebook for ${className}`}>
        <h4 className="tw-small tw-strong" style={{ margin: 0 }}>The whole TEAMS gradebook (a copy, as TEAMS had it)</h4>
        {copies.map((section) => <TeamsGradebookCopy key={section.sectionRef} section={section} className={className} />)}
      </section>
      <TeamsMakeupList rows={makeupRows} assignments={makeupOptions} pending={pendingMakeups} onChoose={chooseMakeup} partsFor={makeupPartsFor} countsOnItsOwn={makeupCountsTwice} />

      <h4 className="tw-small tw-strong" style={{ margin: 0 }}>MathMaster's lessons in TEAMS</h4>
      {view.unreadSections.map((section) => (
        <div key={section.sectionRef} role="status" className="tw-notice" data-tone="warning">
          {section.tooLarge ? `TEAMS ${section.sectionRef} has too many grades to show here.` : `TEAMS ${section.sectionRef} has not been read yet.`}
        </div>
      ))}

      {pendingOnce && (
        <div role="status" className="tw-notice tw-small" data-tone="info" data-teams-send-once>
          The next sync sends only {pendingOnce}, then your choice of lessons applies again. Press Sync in the extension.{' '}
          <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => sendOnce(null)}>Cancel</button>
        </div>
      )}
      <fieldset className="tw-stack" style={{ gap: 8, border: '1px solid var(--mm-tint-border)', borderRadius: 8, padding: 10, minWidth: 0 }}>
        <legend className="tw-small tw-strong">What the sync sends for {className}</legend>
        <label className="tw-row tw-small" style={labelStyle}>
          <input type="radio" name={`sync-mode-${classId}`} checked={mode === 'all'} disabled={saving} onChange={() => setMode('all')} />
          Every lesson
        </label>
        <label className="tw-row tw-small" style={labelStyle}>
          <input type="radio" name={`sync-mode-${classId}`} checked={mode === 'chosen'} disabled={saving} onChange={() => setMode('chosen')} />
          Only the lessons I check ({checkedCount} of {listed.length})
        </label>
        {mode === 'chosen' && (
          <div className="tw-row" style={{ gap: 6 }}>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set(listed.map((lesson) => lesson.targetKey)))}>Check all</button>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set())}>Check none</button>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set(listed.filter((lesson) => lesson.state === 'toSend').map((lesson) => lesson.targetKey)))}>Check the ones with something to send</button>
          </div>
        )}
        <p className="tw-small tw-muted" style={{ margin: 0 }} data-teams-route-note>
          Each lesson below is Counted, #Count 0, Extra credit or Not sent. A #Count 0 lesson is a make-up: a new TEAMS assignment for it is named "MU: ..." and never counts in the average, and parents can see it in TEAMS. A lesson that is Not sent stays in MathMaster only. To send every lesson except a few, choose Every lesson and set those few to Not sent.
        </p>
        <p className="tw-small tw-muted" style={{ margin: 0 }} data-teams-route-extra-note>{extraCreditWrites ? TEAMS_EXTRA_CREDIT_EXPLAINED : TEAMS_EXTRA_CREDIT_OFF_NOTE}</p>
        {mode === 'chosen' && checkedCount === 0 && <div className="tw-small" role="status">Nothing is checked, so a sync changes nothing for this class.</div>}
        <div className="tw-row" style={{ gap: 6 }}>
          <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={saving || !unsaved} onClick={() => save()}>{saving ? 'Saving…' : 'Save what to sync'}</button>
          <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => load({ keepChoice: unsaved })}>Refresh</button>
        </div>
        {error && <div role="alert" className="tw-notice" data-tone="danger">{error}</div>}
        <div role="status" className={notice ? 'tw-notice' : 'tw-sr-only'} data-tone={notice?.tone}>{notice?.text}</div>
      </fieldset>

      <TeamsPracticePassSetting
        classId={classId}
        className={className}
        state={loaded.practicePass}
        onSaved={(practicePass) => { setLoaded((current) => ({ ...current, practicePass })); onSaved(); }}
      />

      <label className="tw-row tw-small" style={labelStyle}>
        <input type="checkbox" checked={onlyChanges} onChange={(event) => setOnlyChanges(event.target.checked)} />
        Show only lessons with something to send or to decide
      </label>
      <ul className="tw-small" aria-label={`TEAMS sync state by lesson for ${className}`} style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
        {shownLessons.map((lesson) => (
          <MirrorLesson
            key={lesson.targetKey}
            lesson={lesson}
            route={routeShown(lesson)}
            choosing={shownMode === 'chosen'}
            checked={checked.has(lesson.targetKey)}
            saving={saving}
            sendingOnce={loaded.sendOnce?.targetKey === lesson.targetKey}
            actions={lessonActions}
            extraCreditWrites={extraCreditWrites}
          />
        ))}
      </ul>
      {shownLessons.length === 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>{onlyChanges ? 'Nothing to send or to decide.' : 'No lessons in this marking period.'}</p>}

      {view.unrouted.length > 0 && (
        <div className="tw-notice tw-small" data-tone="warning" data-teams-mirror-unrouted>
          <div className="tw-strong">Not in one linked TEAMS section, so these grades cannot be sent:</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
            {view.unrouted.map((row) => (
              <li key={row.sis} style={{ overflowWrap: 'anywhere' }}>{row.label}: {row.lessons} lesson{row.lessons === 1 ? '' : 's'}. {row.detail}.</li>
            ))}
          </ul>
        </div>
      )}

      {view.grids.length > 0 && (
        <div className="tw-row" role="group" aria-label="What the grades below show" style={{ gap: 6 }}>
          {GRID_MODES.map((option) => (
            <button key={option.id} type="button" className={`tw-btn tw-btn--sm${grid === option.id ? ' tw-btn--primary' : ''}`} aria-pressed={grid === option.id} onClick={() => setGrid(option.id)}>{option.label}</button>
          ))}
        </div>
      )}
      {view.grids.map((section) => <MirrorGrid key={section.sectionRef} section={section} grid={shownGrid} className={className} />)}
    </div>
  );
}
