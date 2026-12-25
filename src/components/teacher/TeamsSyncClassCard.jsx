import { Suspense, lazy, memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyPendingTeamsOps,
  describeRemovalBatchFailure,
  describeRemovalBatchResult,
  describeTeamsSyncState,
  teamsSyncStanding,
  teamsToolsOpen,
  formatTeamsSections,
  groupTeamsExceptions,
  parseTeamsSectionsDraft,
  publishResultMessage,
  teamsCardParts,
 } from '../../platform/gradeTransfer/teamsSyncPanelModel.js';
import {
  getTeamsSyncState,
  publishTeamsSyncTargets,
  setTeamsSyncMatches,
  setTeamsSyncRemoval,
  setTeamsSyncRemovals,
  setTeamsSyncSections,
} from '../../platform/gradeTransfer/teamsSyncStore.js';
import { getTeamsSyncStateForVisit } from '../../platform/gradeTransfer/teamsVisitReads.js';
import { selectionSummary } from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import TeamsMatchList from './TeamsMatchList.jsx';
import TeamsRemovalList from './TeamsRemovalList.jsx';
import { useToast } from '../../ui/Toast.jsx';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

// The gradebook mirror is its own chunk: it is only for a teacher who opens it.
const TeamsGradebookMirror = lazy(() => import('./TeamsGradebookMirror.jsx'));
// So is the class's outlook, which brings the student's own card with it.
const TeamsClassOutlook = lazy(() => import('./TeamsClassOutlook.jsx'));
// The audit grid (phase 2b): its own chunk too, read only when opened.
const TeamsAuditGrid = lazy(() => import('./TeamsAuditGrid.jsx'));
// The routing screen (phase 2b): route, match and make-up in one place. It is
// in the gradebook's chunk (see TeamsGradebookMirror.jsx), loaded only when opened.
const TeamsRoutingScreen = lazy(() => import('./TeamsGradebookMirror.jsx').then((module) => ({ default: module.TeamsRoutingScreen })));

// The browser draws what was just set ("Sending…") before the work that follows.
const afterPaint = () => new Promise((resolve) => {
  if (typeof requestAnimationFrame !== 'function') { resolve(); return; }
  requestAnimationFrame(() => setTimeout(resolve, 0));
});

const NO_TICKS = new Set();

/*
 * ONE CLASS of Grade Export's "Automatic TEAMS sync" (TeamsSyncPanel.jsx).
 *
 * Each class keeps its own state here, so typing in one class's field, or
 * choosing in one class's list, draws that class and no other. (All seven
 * used to be one component: every key and every choice drew every class.)
 *
 * THE SERVER IS THE ONLY AUTHORITY. `server` is the last thing it said: the
 * class's sync state as read, or a save's own answer. Every save's answer is
 * used as it comes back; nothing waits for a second read of the class.
 *
 * Removing lessons, sending one again and confirming a count are shown the
 * moment the teacher asks (`pending`, laid over `server` by
 * applyPendingTeamsOps, each marked "Saving…"), because they are a list of
 * simple decisions the teacher goes down quickly. When the server answers,
 * its answer replaces what is shown. When it refuses a lesson, or cannot be
 * reached, that lesson goes back to where it was, the notice names it and
 * the reason, and it is ticked again, so no choice is lost without a word.
 * After a save that failed, the class is read again, so the screen is what
 * the server has even if the answer was only lost on the way back.
 *
 * Everything this class asks of the server goes one request at a time, in the
 * order asked (`queue`), so an older answer never lands on top of a newer one.
 */
function TeamsSyncClassCard({
  entry,
  // The panel has been opened: nothing is read from the server before that.
  opened = false,
  // (classId) => what "Send now" sends, projected at the click.
  buildTargets,
  // (classId) => the same targets as the screen last built them, for the lists.
  targetsFor,
  labelFor,
  studentIdFor,
  makeupOptionsFor,
  ready = false,
  // The new teacher view's TEAMS tabs (plan 2026-12-07, phase 3): draw one part of the card.
  // null: the whole card, as Grade Export always has. 'sync': the status, sections and Send now,
  // with no tools. 'differences' | 'routes' | 'outlook' | 'gradebook': that tool only, under the
  // class's name and status. `focusOpen`: the tool starts open (one class is shown).
  focus = null,
  focusOpen = false,
  // (focus) => open that TEAMS tab: a message on one tab that points at a tool on another links to it.
  onOpenFocus = null,
}) {
  const { classId } = entry;
  const { showsSetup, compact, showsTool, startsOpen } = teamsCardParts(focus, focusOpen);
  const name = entry.name || entry.period || classId;
  const [server, setServer] = useState(null);
  const [pending, setPending] = useState([]);
  const [draft, setDraft] = useState(null);
  // 'sections' | 'send' | 'matches' while that save is on its way.
  const [working, setWorking] = useState(null);
  const [notice, setNotice] = useState(null);
  // Which of the class's lists is open: each is built only then. `asked` is
  // what the teacher opened, set at the click; the list itself is drawn right
  // after, a little at a time (a transition), so opening 200 dropdowns does
  // not hold the click, and says "Loading…" until it is there.
  const [asked, setAsked] = useState(() => ({ outlook: startsOpen('outlook'), audit: startsOpen('audit'), routing: startsOpen('routing'), mirror: startsOpen('mirror'), matches: false, removals: false }));
  const [outlookOpen, setOutlookOpen] = useState(() => startsOpen('outlook'));
  const [auditOpen, setAuditOpen] = useState(() => startsOpen('audit'));
  const [routingOpen, setRoutingOpen] = useState(() => startsOpen('routing'));
  const [mirrorOpen, setMirrorOpen] = useState(() => startsOpen('mirror'));
  const [matchOpen, setMatchOpen] = useState(false);
  const [removalOpen, setRemovalOpen] = useState(false);
  const toggled = (which, setOpen) => (event) => {
    const { open } = event.currentTarget;
    setAsked((current) => (current[which] === open ? current : { ...current, [which]: open }));
    startTransition(() => setOpen(open));
  };
  // The new view keeps this card across its TEAMS tabs: when the tab changes, the new tab's
  // tool opens as it would on a first draw (never in Grade Export itself, whose focus is always null).
  const focusKey = `${focus}:${focusOpen}`;
  const drawnFocus = useRef(focusKey);
  useEffect(() => {
    if (drawnFocus.current === focusKey) return;
    drawnFocus.current = focusKey;
    // Each tool is open exactly when its fold starts open on this tab. One opened on another tab is closed:
    // left open, it was mounted again (and read the server) inside a fold drawn closed (re-review, finding 12).
    const open = teamsToolsOpen(focus, focusOpen);
    setAsked(open);
    setOutlookOpen(open.outlook);
    setAuditOpen(open.audit);
    setRoutingOpen(open.routing);
    setMirrorOpen(open.mirror);
    setMatchOpen(open.matches);
    setRemovalOpen(open.removals);
    // startsOpen is a function of focus and focusOpen, which focusKey holds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);
  const [ticked, setTicked] = useState(NO_TICKS);
  const queue = useRef(Promise.resolve());
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const state = useMemo(() => applyPendingTeamsOps(server, pending), [server, pending]);

  // One request at a time, in the order asked.
  const inTurn = useCallback((run) => {
    const next = queue.current.then(run, run);
    queue.current = next.catch(() => {});
    return next;
  }, []);

  const read = useCallback(async () => {
    try {
      // The new view's TEAMS tabs share the visit's kept answer with Home's card (a minute old at most,
      // and dropped by any save or send); Grade Export itself asks the server, as always.
      const next = await (focus ? getTeamsSyncStateForVisit : getTeamsSyncState)({ classId });
      if (!alive.current) return;
      setServer(next);
      setDraft((current) => (current === null ? formatTeamsSections(next.sections) : current));
    } catch (error) {
      if (alive.current) setNotice({ tone: 'danger', text: `The TEAMS sync status could not load: ${teacherErrorSentence(error)}` });
    }
  }, [classId, Boolean(focus)]);
  const load = useCallback(() => inTurn(read), [inTurn, read]);

  // Read once, when the panel is first open: also for a class that joins the
  // list afterwards (Grade Export's class filter changed).
  const requested = useRef(false);
  useEffect(() => {
    if (!opened || requested.current) return;
    requested.current = true;
    load();
  }, [opened, load]);

  const { confirm } = useToast();
  const saveSections = async () => {
    const parsed = parseTeamsSectionsDraft(draft);
    if (!parsed.ok) {
      setNotice({ tone: 'warning', text: parsed.error });
      return;
    }
    // An emptied box unlinks the class, so it is asked first; with nothing linked there is nothing to save.
    if (!parsed.sections.length) {
      const linkedNow = formatTeamsSections(server?.sections);
      if (!linkedNow) {
        setNotice({ tone: 'warning', text: 'Type a TEAMS section first.' });
        return;
      }
      const unlink = await confirm({
        title: `Unlink ${name} from TEAMS?`,
        message: `It is linked to ${linkedNow}. MathMaster stops sending this class's grades to TEAMS until you type a section and save again.`,
        confirmLabel: 'Unlink',
        cancelLabel: 'Keep it linked',
        tone: 'danger',
      });
      if (!alive.current) return;
      if (!unlink) {
        setDraft(linkedNow);
        setNotice(null);
        return;
      }
    }
    setWorking('sections');
    try {
      const saved = await inTurn(() => setTeamsSyncSections({ classId, sections: parsed.sections }));
      if (!alive.current) return;
      setServer((current) => (current ? { ...current, sections: saved.sections || parsed.sections } : current));
      setDraft(formatTeamsSections(parsed.sections));
      setNotice({
        tone: 'success',
        text: parsed.sections.length
          ? `Linked to TEAMS ${formatTeamsSections(parsed.sections)}.`
          : 'Unlinked from TEAMS. Nothing more is synced for this class.',
      });
      // The rest of the class's state (what was read from the old sections) follows.
      load();
    } catch (error) {
      if (alive.current) setNotice({ tone: 'danger', text: teacherErrorSentence(error, 'The TEAMS link was not saved. Try again.') });
    } finally {
      if (alive.current) setWorking(null);
    }
  };

  const sendGrades = async () => {
    setWorking('send');
    try {
      await afterPaint();
      const result = await inTurn(() => publishTeamsSyncTargets({ classId, targets: buildTargets(classId) }));
      if (!alive.current) return;
      setNotice(publishResultMessage(result, entry.name || entry.period || 'this class'));
      load();
    } catch (error) {
      if (alive.current) setNotice({ tone: 'danger', text: teacherErrorSentence(error, 'The grades were not made ready for TEAMS. Try again.') });
    } finally {
      if (alive.current) setWorking(null);
    }
  };

  /*
   * Remove lessons from TEAMS, send them again, or confirm the grades that go
   * with one: shown at once, then settled by the server's answer.
   *   change = { kind: 'remove' | 'restore', items: [{ key, name }] }
   *          | { kind: 'confirm', items: [{ key, name }], confirmGradeCount }
   */
  const changeRemovals = useCallback((change) => {
    const { kind, items } = change;
    if (!items.length) return;
    const targetKeys = items.map((item) => item.key);
    const op = kind === 'confirm'
      ? { kind, targetKey: targetKeys[0], confirmGradeCount: change.confirmGradeCount }
      : { kind, targetKeys, at: new Date().toISOString() };
    setPending((current) => [...current, op]);
    if (kind === 'remove') setTicked((current) => new Set([...current].filter((key) => !targetKeys.includes(key))));
    setNotice(null);
    // Whatever was not saved is ticked again: the teacher's choice is still there.
    const tickAgain = (failed) => { if (kind === 'remove' && failed.length) setTicked((current) => new Set([...current, ...failed.map((item) => item.key)])); };
    inTurn(async () => {
      try {
        const answer = kind === 'confirm'
          ? await setTeamsSyncRemoval({ classId, targetKey: op.targetKey, action: 'confirm', confirmGradeCount: op.confirmGradeCount })
          : await setTeamsSyncRemovals({ classId, action: kind, targetKeys });
        if (!alive.current) return;
        // The server's own list of removals is what is shown from here.
        setServer((current) => (current ? { ...current, removals: answer.removals || {} } : current));
        if (kind === 'confirm') {
          setNotice({ tone: 'success', text: 'Confirmed. The extension removes it from TEAMS on its next sync.' });
        } else {
          const outcome = describeRemovalBatchResult({ action: kind, requested: items, results: answer.results });
          setNotice({ tone: outcome.tone, text: outcome.text });
          tickAgain(outcome.failed);
        }
      } catch (error) {
        if (!alive.current) return;
        const outcome = describeRemovalBatchFailure({ action: kind, requested: items, error });
        setNotice({ tone: outcome.tone, text: outcome.text });
        tickAgain(outcome.failed);
        // The answer may only have been lost on the way back: show what the server has.
        await read();
      } finally {
        if (alive.current) setPending((current) => current.filter((item) => item !== op));
      }
    });
  }, [classId, inTurn, read]);
  const removeLessons = useCallback((items) => changeRemovals({ kind: 'remove', items }), [changeRemovals]);
  const restoreLesson = useCallback((item) => changeRemovals({ kind: 'restore', items: [item] }), [changeRemovals]);
  const confirmLesson = useCallback((item, confirmGradeCount) => changeRemovals({ kind: 'confirm', items: [item], confirmGradeCount }), [changeRemovals]);

  // Save every lesson section's match for the class (teamsSyncMatch.js).
  const saveMatches = useCallback(async (matches) => {
    setWorking('matches');
    try {
      const saved = await inTurn(() => setTeamsSyncMatches({ classId, matches }));
      if (!alive.current) return true;
      setServer((current) => (current ? { ...current, matches: saved.matches || {}, matchesReviewedAt: saved.matchesReviewedAt || current.matchesReviewedAt } : current));
      const matched = Object.keys(saved.matches || {}).length;
      setNotice({
        tone: 'success',
        text: `Saved. ${matched} lesson section${matched === 1 ? '' : 's'} go${matched === 1 ? 'es' : ''} to your own TEAMS assignments; the sync makes a new TEAMS assignment for the other ${matches.length - matched}.`,
      });
      return true;
    } catch (error) {
      // Nothing was saved, and every choice is still in the list.
      if (alive.current) setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(error)} Your choices are still here; press Save matches to try again.` });
      return false;
    } finally {
      if (alive.current) setWorking(null);
    }
  }, [classId, inTurn]);

  // The new view (a `focus`): the standing Home's card counts (teamsSyncStanding), so the two never disagree.
  // The classic card (no focus): describeTeamsSyncState, as always.
  const status = focus ? teamsSyncStanding(state, focus === 'sync' ? { matchPlace: 'on the Routes & make-ups tab' } : {}) : describeTeamsSyncState(state);
  const groups = useMemo(() => groupTeamsExceptions(server?.lastStep?.exceptions || [], labelFor), [server, labelFor]);
  const decisions = useMemo(() => groups.filter((group) => !group.info), [groups]);
  const notes = useMemo(() => groups.filter((group) => group.info), [groups]);
  const linked = (state?.sections || []).length > 0;
  const isWorking = working !== null;
  const inputId = `teams-sections-${classId}`;
  // The class's lessons, for the two lists: asked for only while one is open.
  const targets = matchOpen || removalOpen ? targetsFor(classId) || [] : null;
  const removedCount = Object.keys(state?.removals || {}).length;
  const summary = selectionSummary(state?.selection, Number(state?.targetCount || 0));

  // The Sync tab draws the card as one row (name, status, Send now), the rest folded (`compact`).
  const detailLines = status.details.map((line) => <div key={line} className="tw-small tw-muted">{line}</div>);
  const sendButton = (
    <button
      type="button"
      className="tw-btn tw-btn--sm tw-btn--primary"
      disabled={!linked || !ready || isWorking}
      title={!ready ? 'Waiting for the export history to load' : undefined}
      onClick={sendGrades}
    >
      {working === 'send' ? 'Sending…' : 'Send now'}
    </button>
  );
  const sectionsRow = (
    <div className="tw-row" style={{ alignItems: 'flex-end' }}>
      {/* minWidth 0 and a minmax(0, 1fr) column let the field shrink to a phone
          at 200% text; otherwise the input's own width holds it at 360px. */}
      <label htmlFor={inputId} className="tw-small tw-strong" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, flex: '1 1 240px', minWidth: 0, maxWidth: 360 }}>
        TEAMS section(s)
        <input
          id={inputId}
          className="tw-input"
          style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          value={draft ?? ''}
          placeholder="e.g. 15001/05"
          disabled={!state || isWorking}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <button type="button" className="tw-btn tw-btn--sm" disabled={!state || isWorking} onClick={saveSections}>
        {working === 'sections' ? 'Saving…' : 'Save sections'}
      </button>
      {!compact && sendButton}
    </div>
  );

  return (
    <div className="tw-card tw-stack" style={{ gap: 8 }} data-teams-sync-class={classId}>
      <div className="tw-row" style={{ gap: 8 }}>
        <strong>{name}</strong>
        <span className="tw-pill" data-tone={status.tone}>{status.headline}</span>
        {compact && <span className="tw-spacer" />}
        {compact && sendButton}
      </div>
      {/* The Sync tab: one row a class. What the classic card lists under the name is one press away,
          and is open already for a class that still needs its TEAMS section. */}
      {compact ? (
        <details data-teams-sync-setup open={state && !linked ? true : undefined}>
          <summary className="tw-small tw-link" style={{ display: 'inline' }}>Details and TEAMS sections</summary>
          <div className="tw-stack" style={{ gap: 8, marginTop: 6 }}>
            {detailLines}
            {sectionsRow}
          </div>
        </details>
      ) : (
        <>
          {detailLines}
          {showsSetup && sectionsRow}
        </>
      )}
      {/* Always in the card, so a screen reader announces the text put in it: a status mounted with its text
          already in it is not announced by every one (a11y sweep 2026-11-28). Hidden while it has nothing to say. */}
      <div role="status" className={notice ? 'tw-notice' : 'tw-sr-only'} data-tone={notice?.tone} data-teams-sync-notice>{notice?.text}</div>
      {/* On the new view's Sync tab the matching tool is on another tab: one press opens it (finding 18). */}
      {focus === 'sync' && onOpenFocus && state?.lastStep?.status === 'needsMatching' && (
        <div><button type="button" className="tw-btn tw-btn--sm" data-teams-open-matching onClick={() => onOpenFocus('routes')}>Open Routes &amp; make-ups to match lessons</button></div>
      )}
      {showsSetup && summary && <div className="tw-small tw-strong">{summary}</div>}
      {showsSetup && decisions.length > 0 && (
        <details data-teams-sync-decisions>
          <summary className="tw-small tw-link" style={{ display: 'inline' }}>
            Needs your decision ({state.lastStep.exceptionCount})
          </summary>
          {decisions.map((group) => (
            <div key={group.title} className="tw-stack" style={{ gap: 2, marginTop: 6 }}>
              <span className="tw-small tw-strong">{group.title}</span>
              <ul className="tw-small" style={{ margin: 0, paddingLeft: 18 }}>
                {group.items.map((item, index) => (
                  <li key={`${item.code}-${item.who}-${item.where}-${index}`}>
                    {[item.who, item.where, item.values].filter(Boolean).join(' · ') || item.message}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {state.lastStep.exceptionCount > (state.lastStep.exceptions || []).filter((item) => item.info !== true).length && (
            <div className="tw-small tw-muted">Showing the first {(state.lastStep.exceptions || []).filter((item) => item.info !== true).length}.</div>
          )}
        </details>
      )}
      {/* Notes only: nothing waits on them (TEAMS_INFO_EXCEPTIONS). */}
      {showsSetup && notes.length > 0 && (
        <details data-teams-sync-notes>
          <summary className="tw-small tw-link" style={{ display: 'inline' }}>
            Notes ({notes.reduce((sum, group) => sum + group.items.length, 0)})
          </summary>
          {notes.map((group) => (
            <div key={group.title} className="tw-stack" style={{ gap: 2, marginTop: 6 }}>
              <span className="tw-small tw-strong">{group.title}</span>
              <ul className="tw-small" style={{ margin: 0, paddingLeft: 18 }}>
                {group.items.map((item, index) => (
                  <li key={`${item.code}-${item.where}-${index}`}>{[item.where, item.values].filter(Boolean).join(' · ') || item.message}</li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      )}
      {!linked && focus && focus !== 'sync' && state && <p className="tw-small tw-muted" style={{ margin: 0 }}>This class is not linked to TEAMS yet. Link it on the Sync tab.</p>}
      {linked && showsTool('outlook') && (
        <details data-teams-sync-outlook open={startsOpen('outlook') || undefined} onToggle={toggled('outlook', setOutlookOpen)}>
          <summary className="tw-small tw-link tw-strong" style={{ display: 'inline' }}>
            Outlook: who can still reach 70, and each student’s own TEAMS card
          </summary>
          {asked.outlook && !outlookOpen && <div role="status" className="tw-small tw-muted">Loading the outlook…</div>}
          {outlookOpen && (
            <Suspense fallback={<div role="status" className="tw-small tw-muted">Loading the outlook…</div>}>
              <TeamsClassOutlook classId={classId} className={name} />
            </Suspense>
          )}
        </details>
      )}
      {linked && showsTool('audit') && (
        <details data-teams-sync-audit open={startsOpen('audit') || undefined} onToggle={toggled('audit', setAuditOpen)}>
          <summary className="tw-small tw-link tw-strong" style={{ display: 'inline' }}>
            Audit grid: TEAMS beside MathMaster, cell by cell, with the reason for every difference
          </summary>
          {asked.audit && !auditOpen && <div role="status" className="tw-small tw-muted">Loading the audit grid…</div>}
          {auditOpen && (
            <Suspense fallback={<div role="status" className="tw-small tw-muted">Loading the audit grid…</div>}>
              <TeamsAuditGrid classId={classId} className={name} buildTargets={targetsFor} labelFor={labelFor} studentIdFor={studentIdFor} extraCreditWrites={server?.capabilities?.extraCreditWrites !== false} />
            </Suspense>
          )}
        </details>
      )}
      {linked && showsTool('routing') && (
        <details data-teams-sync-routing open={startsOpen('routing') || undefined} onToggle={toggled('routing', setRoutingOpen)}>
          <summary className="tw-small tw-link tw-strong" style={{ display: 'inline' }}>
            Routing: every lesson and TEAMS assignment, its route, its TEAMS match and its make-up
          </summary>
          {asked.routing && !routingOpen && <div role="status" className="tw-small tw-muted">Loading the routing screen…</div>}
          {routingOpen && (
            <Suspense fallback={<div role="status" className="tw-small tw-muted">Loading the routing screen…</div>}>
              <TeamsRoutingScreen classId={classId} className={name} buildTargets={targetsFor} labelFor={labelFor} studentIdFor={studentIdFor} makeupOptionsFor={makeupOptionsFor} byLine={focus === 'routes'} state={state} onSaved={load} />
            </Suspense>
          )}
        </details>
      )}
      {linked && showsTool('mirror') && (
        <details data-teams-sync-mirror open={startsOpen('mirror') || undefined} onToggle={toggled('mirror', setMirrorOpen)}>
          <summary className="tw-small tw-link tw-strong" style={{ display: 'inline' }}>
            TEAMS gradebook: every TEAMS grade and average, what has synced, and what to sync
          </summary>
          {asked.mirror && !mirrorOpen && <div role="status" className="tw-small tw-muted">Loading the TEAMS gradebook…</div>}
          {mirrorOpen && (
            <Suspense fallback={<div role="status" className="tw-small tw-muted">Loading the TEAMS gradebook…</div>}>
              <TeamsGradebookMirror classId={classId} className={name} buildTargets={targetsFor} labelFor={labelFor} studentIdFor={studentIdFor} makeupOptionsFor={makeupOptionsFor} onSaved={load} extraCreditWrites={server?.capabilities?.extraCreditWrites !== false} />
            </Suspense>
          )}
        </details>
      )}
      {linked && showsTool('matches') && (
        <details data-teams-sync-matches open={startsOpen('matches') || undefined} onToggle={toggled('matches', setMatchOpen)}>
          <summary className="tw-small tw-link" style={{ display: 'inline' }}>
            Match lessons to assignments already in TEAMS{state?.matchesReviewedAt ? ` (${Object.keys(state.matches || {}).length} matched)` : ''}
          </summary>
          {asked.matches && !matchOpen && <div role="status" className="tw-small tw-muted">Loading the lessons…</div>}
          {matchOpen && (
            <TeamsMatchList
              classId={classId}
              className={name}
              targets={targets}
              sections={state.sections}
              teamsColumns={state.teamsColumns}
              matches={state.matches}
              columnMap={state.columnMap}
              routes={state.routes}
              reviewed={Boolean(state.matchesReviewedAt)}
              saving={working === 'matches'}
              onSave={saveMatches}
            />
          )}
        </details>
      )}
      {linked && showsTool('removals') && (
        <details data-teams-sync-removals open={startsOpen('removals') || undefined} onToggle={toggled('removals', setRemovalOpen)}>
          <summary className="tw-small tw-link" style={{ display: 'inline' }}>
            Remove lessons from TEAMS{removedCount ? ` (${removedCount} removed)` : ''}
          </summary>
          {asked.removals && !removalOpen && <div role="status" className="tw-small tw-muted">Loading the lessons…</div>}
          {removalOpen && (
            <TeamsRemovalList
              classId={classId}
              className={name}
              targets={targets}
              state={state}
              ticked={ticked}
              onTicked={setTicked}
              onRemove={removeLessons}
              onRestore={restoreLesson}
              onConfirm={confirmLesson}
            />
          )}
        </details>
      )}
    </div>
  );
}

export default memo(TeamsSyncClassCard);
