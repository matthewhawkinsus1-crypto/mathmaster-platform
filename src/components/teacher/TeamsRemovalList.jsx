import { memo, useCallback, useMemo, useState } from 'react';
import Dialog from '../../ui/Dialog.jsx';
import {
  describeTeamsRemovals,
  filterRemovalChoices,
  removableTeamsTargets,
  removalBatchConfirmation,
  removalConfirmationMatches,
} from '../../platform/gradeTransfer/teamsSyncPanelModel.js';

/*
 * REMOVE LESSONS FROM TEAMS, for one class of Grade Export's "Automatic TEAMS
 * sync" (the owner, 2026-11-27; several at once, 2026-12-02: "The delete
 * should allow multiple to be selected first then able to remove many at 1
 * time").
 *
 * The teacher ticks the lessons, presses Remove, and answers one question that
 * names every one of them. Nothing is recorded before that answer. The class
 * card sends them in one request and shows them as removed at once, "Saving…"
 * until the server answers (TeamsSyncClassCard.jsx); a lesson the server
 * refused comes back here ticked, with the reason in the card's notice.
 *
 * Below the checklist, as before: each removed lesson, where it stands in
 * each TEAMS section, the typed count that confirms one holding grades, and
 * "Send to TEAMS again".
 */

// A whole row is the target: 44px tall, the box and its words together.
const optionStyle = { display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, padding: '2px 8px', cursor: 'pointer', overflowWrap: 'anywhere' };
const boxStyle = { width: 22, height: 22, flex: '0 0 auto', margin: 0 };

// One lesson of the checklist, drawn again only when its own tick changes.
const RemoveOption = memo(function RemoveOption({ targetKey, name, checked, onTick }) {
  return (
    <li data-teams-remove-option={targetKey}>
      <label style={optionStyle}>
        <input type="checkbox" style={boxStyle} checked={checked} data-key={targetKey} onChange={onTick} />
        <span>{name}</span>
      </label>
    </li>
  );
});

function TeamsRemovalList({
  classId,
  className = 'this class',
  // The class's sync targets, the same array until one changes.
  targets,
  // The class's sync state, with the changes the server has not answered yet
  // laid over it (teamsSyncPanelModel.js applyPendingTeamsOps).
  state,
  // The lessons ticked to remove (target keys), kept by the card so one the
  // server refused can be ticked again.
  ticked,
  onTicked,
  // ([{ key, name }]) => void: remove these, in one request.
  onRemove,
  // ({ key, name }) => void
  onRestore,
  // ({ key, name }, gradeCount) => void
  onConfirm,
}) {
  const [search, setSearch] = useState('');
  const [asking, setAsking] = useState(false);
  const [confirmDrafts, setConfirmDrafts] = useState({});

  const removable = useMemo(() => removableTeamsTargets(state, targets || []), [state, targets]);
  const removed = useMemo(() => describeTeamsRemovals(state, targets || []), [state, targets]);
  const shown = useMemo(() => filterRemovalChoices(removable, search), [removable, search]);
  // Only lessons still in the list count: one removed meanwhile is not asked about.
  const chosen = useMemo(() => removable.filter((item) => ticked.has(item.key)), [removable, ticked]);
  const allShownTicked = shown.length > 0 && shown.every((item) => ticked.has(item.key));

  const tick = useCallback((event) => {
    const { key } = event.currentTarget.dataset;
    const { checked } = event.currentTarget;
    onTicked((current) => {
      const next = new Set(current);
      if (checked) next.add(key); else next.delete(key);
      return next;
    });
  }, [onTicked]);
  const tickShown = () => onTicked((current) => {
    const next = new Set(current);
    shown.forEach((item) => { if (allShownTicked) next.delete(item.key); else next.add(item.key); });
    return next;
  });

  const question = asking ? removalBatchConfirmation(chosen, className) : null;
  const searchId = `teams-remove-search-${classId}`;
  const titleId = `teams-remove-title-${classId}`;

  return (
    <div className="tw-stack" style={{ gap: 8, marginTop: 6 }}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        Takes each lesson&apos;s TEAMS assignment out of TEAMS. The lesson, its grades and Grade Export stay in MathMaster.
        Only an assignment MathMaster made is removed; one you made in TEAMS is left there. If it has grades in TEAMS,
        you confirm how many first. Tick every lesson to remove, then remove them together.
      </p>
      {removable.length === 0 ? (
        <p className="tw-small" style={{ margin: 0 }}>No lessons to remove.</p>
      ) : (
        <fieldset className="tw-stack" style={{ gap: 8, border: '1px solid var(--mm-tint-border)', borderRadius: 8, padding: 10, minWidth: 0, margin: 0 }} data-teams-remove-choices>
          <legend className="tw-small tw-strong">Lessons to remove from TEAMS for {className}</legend>
          {removable.length > 8 && (
            <label htmlFor={searchId} className="tw-small tw-strong" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, minWidth: 0, maxWidth: 420 }}>
              Find a lesson
              <input
                id={searchId}
                className="tw-input"
                type="search"
                style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', minHeight: 44 }}
                placeholder="Part of its name…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          )}
          <div className="tw-row" style={{ gap: 8, alignItems: 'center' }}>
            <button type="button" className="tw-btn" style={{ minHeight: 44 }} disabled={!shown.length} onClick={tickShown}>
              {allShownTicked ? `Untick all ${shown.length} shown` : `Tick all ${shown.length} shown`}
            </button>
            {ticked.size > 0 && (
              <button type="button" className="tw-btn" style={{ minHeight: 44 }} onClick={() => onTicked(new Set())}>Untick all</button>
            )}
            <span className="tw-small" role="status">{chosen.length} of {removable.length} ticked</span>
          </div>
          {/* Its own scroll, so 100 lessons do not push Remove off the screen; reachable by keyboard. */}
          <ul
            className="tw-small"
            tabIndex={0}
            aria-label={`Lessons that can be removed from TEAMS for ${className}`}
            style={{ margin: 0, padding: 0, listStyle: 'none', maxHeight: 320, overflowY: 'auto', border: '1px solid var(--mm-tint-border)', borderRadius: 8 }}
          >
            {shown.map((item) => (
              <RemoveOption key={item.key} targetKey={item.key} name={item.name} checked={ticked.has(item.key)} onTick={tick} />
            ))}
          </ul>
          {shown.length === 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>No lesson matches “{search.trim()}”.</p>}
          <div className="tw-row">
            <button type="button" className="tw-btn tw-btn--danger" style={{ minHeight: 44 }} disabled={!chosen.length} onClick={() => setAsking(true)} data-teams-remove-many>
              {chosen.length ? `Remove ${chosen.length} from TEAMS…` : 'Remove from TEAMS…'}
            </button>
          </div>
        </fieldset>
      )}

      {question && (
        <Dialog className="tw-review" onClose={() => setAsking(false)} aria-labelledby={titleId} data-teams-remove-confirm>
          <div className="tw-review__panel">
            <h3 id={titleId} style={{ margin: 0 }}>{question.title}</h3>
            <ul className="tw-small" style={{ margin: 0, paddingLeft: 18, maxHeight: 240, overflowY: 'auto' }} aria-label="Lessons to remove">
              {question.names.map((lesson, index) => <li key={chosen[index].key} style={{ overflowWrap: 'anywhere' }}>{lesson}</li>)}
            </ul>
            <p className="tw-small" style={{ margin: 0 }}>{question.detail}</p>
            <div className="tw-row" style={{ justifyContent: 'flex-end' }}>
              {/* Cancel takes the focus: the answer that changes nothing is the one Enter gives. */}
              <button type="button" className="tw-btn" style={{ minHeight: 44 }} onClick={() => setAsking(false)} data-autofocus>Cancel</button>
              <button
                type="button"
                className="tw-btn tw-btn--danger"
                style={{ minHeight: 44 }}
                onClick={() => { setAsking(false); onRemove(chosen); }}
              >
                {question.confirmLabel}
              </button>
            </div>
          </div>
        </Dialog>
      )}

      {removed.length > 0 && (
        <ul className="tw-small" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 8 }} aria-label={`Lessons removed from TEAMS for ${className}`}>
          {removed.map((item) => {
            const confirmId = `teams-confirm-${classId}-${item.targetKey}`;
            const typed = confirmDrafts[confirmId] ?? '';
            const alreadyConfirmed = item.confirmCount > 0 && item.confirmedGradeCount !== null && item.confirmedGradeCount >= item.confirmCount;
            const lesson = { key: item.targetKey, name: item.lesson };
            return (
              <li key={item.targetKey} className="tw-stack" style={{ gap: 4 }} data-teams-removal={item.targetKey} data-pending={item.pending || undefined}>
                <span className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{item.lesson}</span>
                {item.lines.map((line) => (
                  <span key={line.sectionRef || 'all'} className="tw-row" style={{ gap: 6 }}>
                    <span className="tw-pill" data-tone={alreadyConfirmed && line.state === 'confirm' ? 'neutral' : line.tone}>{line.sectionRef ? `TEAMS ${line.sectionRef}` : 'TEAMS'}</span>
                    <span>
                      {alreadyConfirmed && line.state === 'confirm' ? 'Confirmed. Removed on the next sync.' : line.text}
                      {line.state === 'confirm' && !alreadyConfirmed ? ` ${line.gradeCount} grade${line.gradeCount === 1 ? '' : 's'}.` : ''}
                    </span>
                  </span>
                ))}
                {item.confirmCount > 0 && !alreadyConfirmed && (
                  <div className="tw-row" style={{ alignItems: 'flex-end' }}>
                    <label htmlFor={confirmId} className="tw-small" style={{ display: 'grid', gap: 4, minWidth: 0 }}>
                      {`Type ${item.confirmCount} to remove its ${item.totalGrades} TEAMS grade${item.totalGrades === 1 ? '' : 's'} with it`}
                      <input
                        id={confirmId}
                        className="tw-input"
                        inputMode="numeric"
                        style={{ width: 120 }}
                        value={typed}
                        disabled={item.pending}
                        onChange={(event) => setConfirmDrafts((current) => ({ ...current, [confirmId]: event.target.value }))}
                      />
                    </label>
                    <button
                      type="button"
                      className="tw-btn tw-btn--sm tw-btn--danger"
                      disabled={item.pending || !removalConfirmationMatches(typed, item.confirmCount)}
                      onClick={() => onConfirm(lesson, item.confirmCount)}
                    >
                      Remove with its grades
                    </button>
                  </div>
                )}
                <div>
                  <button type="button" className="tw-btn tw-btn--sm" disabled={item.pending} aria-label={`Send to TEAMS again: ${item.lesson}`} onClick={() => onRestore(lesson)}>
                    Send to TEAMS again
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default memo(TeamsRemovalList);
