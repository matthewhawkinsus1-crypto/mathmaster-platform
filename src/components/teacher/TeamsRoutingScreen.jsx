import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildTeamsRouting, categorySavedText, routingCategoryToSave, routingMakeupToSave, routingMatchPayload, routingTeamsWords, TEAMS_CATEGORY_CHOICES,
} from '../../platform/gradeTransfer/teamsRoutingModel.js';
import { routeSavedText, TEAMS_EXTRA_CREDIT_OFF_NOTE, TEAMS_ROUTE_CHOICES, teamsRouteChoices } from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import {
  buildTeamsCopyView, chooseMakeupWork, makeupCapOf, makeupChoiceOptions, makeupCountsOnItsOwn, makeupRuleSummary, makeupSavedText,
  TEAMS_MAKEUP_DEFAULT_CAP, TEAMS_MAKEUP_EFFECT_CHOICES, teamsMakeupParts,
} from '../../platform/gradeTransfer/teamsGradebookCopyView.js';
import {
  getTeamsSyncMirror, getTeamsSyncState, setTeamsSyncCategory, setTeamsSyncMakeupRule, setTeamsSyncMatches, setTeamsSyncRoute,
} from '../../platform/gradeTransfer/teamsSyncStore.js';
import RoutesList from './next/RoutesList.jsx';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';
import './teamsAudit.css';

/*
 * THE ROUTING SCREEN, inside one class of Grade Export's "Automatic TEAMS
 * sync" (phase 2b of docs/plans/2026-12-03-teams-make-up-rules.md): every
 * MathMaster lesson section and every TEAMS assignment no lesson goes to,
 * side by side, with the three things that route a grade:
 *
 *   the route      Counted, #Count 0, Not sent (setTeamsSyncRoute)
 *   the category   Daily or Test in TEAMS (setTeamsSyncCategory)
 *   the match      which TEAMS assignment the lesson goes to (setTeamsSyncMatches)
 *   the make-up    the rule on that TEAMS assignment (setTeamsSyncMakeupRule)
 *
 * Unmatched items first. Only the existing setters, each the teacher-of-record
 * callable the other lists use; nothing here works out a grade. A choice is
 * shown at once and saved in the order made; one the server refuses goes back.
 * The route choices are TEAMS_ROUTE_CHOICES (teamsRouteChoices): Extra credit
 * is shown but cannot be chosen in a class whose extra credit writes are off.
 *
 * `byLine` (the new view's Routes & make-ups tab): the same lines, one short
 * line each until pressed, with a search (next/RoutesList.jsx). The controls
 * and the saves are the ones here.
 *
 * Its own chunk (TeamsSyncClassCard lazy-loads it). It reads getTeamsSyncMirror
 * once when opened (the copy, for the teacher's own TEAMS assignments, and the
 * make-up rules); the class's sync state is the one the card already holds.
 */
const DEFAULT_API = Object.freeze({ getTeamsSyncMirror, getTeamsSyncState, setTeamsSyncRoute, setTeamsSyncCategory, setTeamsSyncMatches, setTeamsSyncMakeupRule });
const NO_PENDING = Object.freeze({});

const dueWords = (value) => (value ? `due ${value.slice(5).replace('-', '/')}` : '');

// The make-up rule on one TEAMS assignment: the work, what it does, which
// part counts and the highest grade it gives.
//
// A RULE WITH SEVERAL OPTIONS (make-up rules phase 3) is shown here READ-ONLY,
// in one line, with a pointer to Grade Export's make-up list, where its
// options and "how many are needed" are edited (review of #731: this control
// rebuilt every change as one option and dropped `options` and `need`, which
// would have saved "all of A, B, C" as "A alone"). Every save from here also
// carries the whole stored choice, so it never sends a narrower rule.
const MakeupControl = memo(function MakeupControl({ row, label, assignments, pending, disabled, onChoose, partsFor, countsOnItsOwn }) {
  const waiting = pending !== undefined;
  const mixed = !waiting && row.current === 'mixed';
  const shown = waiting ? pending : (row.current && row.current !== 'mixed' ? row.current : null);
  if (shown && makeupChoiceOptions(shown).length > 1) {
    const titleOf = (id) => assignments.find((entry) => entry.id === id)?.title || '';
    return (
      <div className="tw-stack" style={{ gap: 4 }} data-routing-makeup={row.key} data-routing-makeup-several>
        <span className="tw-small" data-routing-makeup-summary>{makeupRuleSummary({ name: label, choice: shown, titleOf })}</span>
        <span className="tw-small tw-muted">This make-up has several options. Change it in "Make-ups for grades below 70", in the TEAMS gradebook copy.</span>
      </div>
    );
  }
  const assignmentId = shown?.assignmentId || '';
  const effect = shown?.effect === 'link' ? 'link' : 'raise';
  const cap = makeupCapOf(shown?.cap) ?? TEAMS_MAKEUP_DEFAULT_CAP;
  const section = shown?.section || '';
  const parts = assignmentId ? partsFor(assignmentId) : [];
  const raising = Boolean(assignmentId) && effect === 'raise';
  // The whole stored choice is carried (its title, and options and need if it
  // ever has them), so a change of one field never narrows the rule.
  const choose = (change) => onChoose(row, { ...shown, assignmentId, effect, cap, section, ...change });
  const chooseCap = (typed) => { const next = makeupCapOf(typed); if (next !== null && next !== cap) choose({ cap: next }); };
  return (
    <div className="tw-stack" style={{ gap: 4 }} data-routing-makeup={row.key}>
      <select className="tw-input" aria-label={`Make-up for ${label}`} value={mixed ? '__mixed' : assignmentId} disabled={disabled} data-saving={waiting || undefined}
        onChange={(event) => onChoose(row, chooseMakeupWork(shown, event.target.value, partsFor(event.target.value)))}>
        {mixed && <option value="__mixed" disabled>Different in each section</option>}
        <option value="">No make-up</option>
        {assignmentId && !assignments.some((entry) => entry.id === assignmentId) && <option value={assignmentId}>{shown.title || 'An assignment no longer listed'}</option>}
        {assignments.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
      </select>
      {assignmentId && (
        <div className="tw-row" style={{ gap: 6 }}>
          <select className="tw-input" aria-label={`What the make-up does for ${label}`} value={effect} disabled={disabled} onChange={(event) => choose({ effect: event.target.value })}>
            {TEAMS_MAKEUP_EFFECT_CHOICES.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
          {raising && parts.length > 1 && (
            <select className="tw-input" aria-label={`Which part of the make-up counts for ${label}`} value={section} disabled={disabled} onChange={(event) => choose({ section: event.target.value })}>
              {!parts.some((part) => part.section === section) && <option value={section}>Choose a part</option>}
              {parts.map((part) => <option key={part.section} value={part.section}>{part.label}</option>)}
            </select>
          )}
          {raising && (
            <label className="tw-row" style={{ gap: 4, flexWrap: 'nowrap' }}>
              up to
              <input key={cap} type="number" className="tw-input" style={{ width: 64 }} min={1} max={100} step={1} inputMode="numeric" defaultValue={cap} disabled={disabled}
                aria-label={`Highest grade the make-up can give for ${label}`}
                onBlur={(event) => chooseCap(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') chooseCap(event.currentTarget.value); }} />
            </label>
          )}
        </div>
      )}
      {mixed && <span className="tw-small tw-muted">The sections have different make-ups. Choose one to give every section the same.</span>}
      {mixed && (
        <ul className="tw-small" style={{ margin: 0, paddingLeft: 18, minWidth: 0 }} data-routing-makeup-stored>
          {(row.stored || []).map((entry) => (
            <li key={`${entry.sectionRef}|${entry.columnId}`} style={{ overflowWrap: 'anywhere' }} data-routing-makeup-stored-several={makeupChoiceOptions(entry.choice).length > 1 || undefined}>
              TEAMS {entry.sectionRef}: {entry.choice ? makeupRuleSummary({ name: label, choice: entry.choice, titleOf: (id) => assignments.find((option) => option.id === id)?.title || '' }) : 'No make-up.'}
            </li>
          ))}
        </ul>
      )}
      {raising && countsOnItsOwn(assignmentId, section) && (
        <span className="tw-small" style={{ color: 'var(--mm-warning-text)' }} data-teams-makeup-twice>The make-up also counts in TEAMS on its own, so the same work helps twice. Set it to Not sent or #Count 0.</span>
      )}
    </div>
  );
});

const RoutingLine = memo(function RoutingLine({ line, saving, pendingMakeup, assignments, actions, partsFor, countsOnItsOwn, extraCreditWrites = true }) {
  const isLesson = line.kind === 'lesson';
  return (
    <li className="tw-route__row tw-small" data-routing-line={line.key} data-routing-kind={line.kind} data-unmatched={line.unmatched || undefined}>
      <div className="tw-stack" style={{ gap: 4 }}>
        {isLesson ? (
          <>
            <span className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{line.name}</span>
            <span className="tw-muted">{[dueWords(line.due), line.closed ? 'closed' : 'open'].filter(Boolean).join(' · ')}</span>
            <select className="tw-input" aria-label={`How ${line.name} goes to TEAMS`} value={line.route} disabled={saving} data-routing-route={line.key}
              onChange={(event) => actions.setRoute(line.key, event.target.value, line.name)}>
              {!TEAMS_ROUTE_CHOICES.some((choice) => choice.value === line.route) && <option value={line.route}>{line.route}</option>}
              {teamsRouteChoices(extraCreditWrites).map((choice) => <option key={choice.value} value={choice.value} disabled={choice.disabled}>{choice.label}</option>)}
            </select>
            <select className="tw-input" aria-label={`TEAMS category for ${line.name}`} value={line.category} disabled={saving} data-routing-category={line.key}
              onChange={(event) => actions.setCategory(line, event.target.value)}>
              {TEAMS_CATEGORY_CHOICES.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}{choice.value === line.defaultCategory ? ' (default)' : ''}</option>)}
            </select>
          </>
        ) : (
          <span className="tw-muted">No MathMaster lesson: your own TEAMS assignment</span>
        )}
      </div>
      <div className="tw-stack" style={{ gap: 6 }}>
        {isLesson ? line.sections.map((entry) => (
          <div key={entry.sectionRef} className="tw-stack" style={{ gap: 2 }}>
            {line.sections.length > 1 && <span className="tw-muted">TEAMS {entry.sectionRef}</span>}
            {entry.synced || line.route === 'none' ? (
              <span style={{ overflowWrap: 'anywhere' }}>{routingTeamsWords(entry, line.route)}</span>
            ) : (
              <>
                <select className="tw-input" aria-label={`TEAMS assignment for ${line.name}${line.sections.length > 1 ? ` in ${entry.sectionRef}` : ''}`} value={entry.columnId} disabled={saving || !entry.read}
                  data-routing-match={entry.rowKey} onChange={(event) => actions.setMatch(entry.rowKey, event.target.value, line.name)}>
                  <option value="">New TEAMS assignment (the sync makes it)</option>
                  {entry.options.map((column) => <option key={column.id} value={column.id}>{column.name}{column.dueDate ? ` · ${dueWords(column.dueDate)}` : ''}</option>)}
                </select>
                {!entry.columnId && <span style={{ color: 'var(--mm-warning-text)' }}>Unmatched: the next sync makes a new TEAMS assignment.</span>}
              </>
            )}
          </div>
        )) : (
          <span className="tw-strong" style={{ overflowWrap: 'anywhere' }}>
            {line.name}
            <span className="tw-muted" style={{ fontWeight: 400 }}> · {[line.category, line.due && `due ${line.due}`, line.sectionRefs.length > 1 ? `${line.sectionRefs.length} sections` : `TEAMS ${line.sectionRefs[0]}`].filter(Boolean).join(' · ')}</span>
          </span>
        )}
      </div>
      <div>
        {line.makeup ? (
          <MakeupControl row={line.makeup} label={line.name} assignments={assignments} pending={pendingMakeup} disabled={!assignments.length} onChoose={actions.chooseMakeup} partsFor={partsFor} countsOnItsOwn={countsOnItsOwn} />
        ) : (
          <span className="tw-muted">{line.route === 'none' ? 'Not in TEAMS, so no make-up rule here.' : 'A make-up rule can be set once it is in TEAMS (after the next Preview or sync).'}</span>
        )}
      </div>
    </li>
  );
});

export default function TeamsRoutingScreen({ classId, className = 'this class', buildTargets = () => [], labelFor, studentIdFor = () => '', makeupOptionsFor = () => [], state: givenState = null, onSaved = () => {}, api = DEFAULT_API, byLine = false }) {
  const [loaded, setLoaded] = useState(null);
  const [ownState, setOwnState] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [only, setOnly] = useState('all');
  const [pendingRoutes, setPendingRoutes] = useState(NO_PENDING);
  const [pendingCategories, setPendingCategories] = useState(NO_PENDING);
  const [pendingMatches, setPendingMatches] = useState(NO_PENDING);
  const [pendingMakeups, setPendingMakeups] = useState(NO_PENDING);
  const [savedMatches, setSavedMatches] = useState(null);
  const queue = useRef(Promise.resolve());
  const inTurn = useCallback((run) => { queue.current = queue.current.then(run, run); return queue.current; }, []);

  // The card's own sync state is used when it is given: then only the mirror is read.
  const hasState = Boolean(givenState);
  const load = useCallback(async () => {
    try {
      const [mirror, state] = await Promise.all([api.getTeamsSyncMirror({ classId }), hasState ? null : api.getTeamsSyncState({ classId })]);
      setLoaded(mirror);
      if (state) setOwnState(state);
      setError('');
    } catch (failure) {
      setError(`The routing screen could not load: ${teacherErrorSentence(failure)}`);
    }
  }, [api, classId, hasState]);
  useEffect(() => { load(); }, [load]);

  const state = givenState || ownState;
  // The class's stored switch (getTeamsSyncState's capabilities), never a guess.
  const extraCreditWrites = state?.capabilities?.extraCreditWrites !== false;
  // A match saved here is shown until the class's own state catches up. When
  // that state changes (this save's refresh, or a save in Match lessons), it
  // is the truth again, so a later save here never replaces a newer match.
  const stateMatches = state?.matches;
  useEffect(() => { setSavedMatches(null); }, [stateMatches]);
  const targets = useMemo(() => (loaded ? buildTargets(classId) || [] : []), [loaded, classId, buildTargets]);
  const copies = useMemo(() => (loaded ? buildTeamsCopyView({ sections: loaded.sections || [], targets, studentIdFor, labelFor }) : []), [loaded, targets]); // eslint-disable-line react-hooks/exhaustive-deps
  const matches = savedMatches || state?.matches || {};
  const routing = useMemo(() => (loaded && state ? buildTeamsRouting({
    targets, sections: state.sections || [], teamsColumns: state.teamsColumns || {}, matches, columnMap: state.columnMap || {},
    routes: loaded.routes, pendingRoutes, pendingMatches, copies, makeupRules: loaded.makeupRules || {}, makeups: loaded.makeups || {},
    categories: loaded.categories || {}, pendingCategories,
  }) : null), [loaded, state, targets, matches, pendingRoutes, pendingMatches, copies, pendingCategories]);

  const assignments = useMemo(() => makeupOptionsFor(classId) || [], [classId, makeupOptionsFor]);
  const partsFor = useCallback((assignmentId) => teamsMakeupParts(targets, classId, assignmentId), [targets, classId]);
  const countsOnItsOwn = useCallback((assignmentId, section) => makeupCountsOnItsOwn({ targets, routes: loaded?.routes, selection: loaded?.selection, classId, assignmentId, section }), [targets, loaded, classId]);

  const settle = (setPending, key, value) => setPending((current) => {
    if (current[key] !== value) return current;
    const { [key]: _done, ...rest } = current;
    return rest;
  });

  const handlers = useRef({});
  handlers.current = {
    setRoute: (targetKey, post, name) => {
      // Extra credit only once the class's writes are on; the server refuses it too.
      if (post === 'extra' && !extraCreditWrites) { setNotice({ tone: 'danger', text: `Not saved: ${TEAMS_EXTRA_CREDIT_OFF_NOTE} ${name} goes to TEAMS as it did before.` }); return; }
      setPendingRoutes((current) => ({ ...current, [targetKey]: post }));
      setNotice(null);
      inTurn(async () => {
        try {
          const result = await api.setTeamsSyncRoute({ classId, targetKey, post: post || null });
          setLoaded((current) => ({ ...current, routes: result.routes || {} }));
          setNotice({ tone: 'success', text: routeSavedText(name, post) });
          onSaved();
        } catch (failure) {
          setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} ${name} goes to TEAMS as it did before.` });
        } finally { settle(setPendingRoutes, targetKey, post); }
      });
    },
    // Daily or Test. The lesson's default is saved as no choice at all.
    setCategory: (line, category) => {
      const targetKey = line.key;
      setPendingCategories((current) => ({ ...current, [targetKey]: category }));
      setNotice(null);
      inTurn(async () => {
        try {
          const result = await api.setTeamsSyncCategory({ classId, targetKey, category: routingCategoryToSave(line, category) });
          setLoaded((current) => ({ ...current, categories: result.categories || {} }));
          setNotice({ tone: 'success', text: categorySavedText(line.name, category) });
          onSaved();
        } catch (failure) {
          setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} ${line.name}'s TEAMS category is as it was.` });
        } finally { settle(setPendingCategories, targetKey, category); }
      });
    },
    // A match is saved with every other lesson's saved match (setTeamsSyncMatches replaces them all).
    setMatch: (rowKey, columnId, name) => {
      const next = { ...pendingMatches, [rowKey]: columnId };
      setPendingMatches(next);
      setNotice(null);
      inTurn(async () => {
        try {
          const saved = await api.setTeamsSyncMatches({ classId, matches: routingMatchPayload(routing.table, next) });
          setSavedMatches(saved.matches || {});
          setNotice({ tone: 'success', text: columnId ? `Saved. ${name} goes to your own TEAMS assignment from the next sync.` : `Saved. The next sync makes a new TEAMS assignment for ${name}.` });
          onSaved();
        } catch (failure) {
          setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} ${name}'s TEAMS assignment is as it was.` });
        } finally { settle(setPendingMatches, rowKey, columnId); }
      });
    },
    chooseMakeup: (row, choice) => {
      const chosen = choice && choice.assignmentId ? choice : null;
      // Never a narrower rule than the one stored (routingMakeupToSave).
      const saving = routingMakeupToSave(row, chosen);
      if (saving.refused) { setNotice({ tone: 'danger', text: `Not saved: ${saving.refused}` }); return; }
      setPendingMakeups((current) => ({ ...current, [row.key]: chosen }));
      setNotice(null);
      inTurn(async () => {
        try {
          const result = await api.setTeamsSyncMakeupRule({ classId, columns: row.columns, rule: saving.rule });
          setLoaded((current) => ({ ...current, makeups: result.makeups || {}, makeupRules: result.makeupRules || {} }));
          const title = chosen ? assignments.find((entry) => entry.id === chosen.assignmentId)?.title || '' : '';
          setNotice({ tone: 'success', text: makeupSavedText({ name: row.name, title, choice: chosen }) });
        } catch (failure) {
          setNotice({ tone: 'danger', text: `Not saved: ${teacherErrorSentence(failure)} The make-up for ${row.name} is as it was.` });
        } finally { settle(setPendingMakeups, row.key, chosen); }
      });
    },
  };
  const actions = useMemo(() => ({
    setRoute: (...args) => handlers.current.setRoute(...args),
    setCategory: (...args) => handlers.current.setCategory(...args),
    setMatch: (...args) => handlers.current.setMatch(...args),
    chooseMakeup: (...args) => handlers.current.chooseMakeup(...args),
  }), []);

  if (error && !loaded) return <div role="alert" className="tw-notice" data-tone="danger">{error}</div>;
  if (!routing) return <div role="status" className="tw-small tw-muted">Loading the routing screen…</div>;

  const shown = routing.lines.filter((line) => (only === 'unmatched' ? line.unmatched : only === 'makeups' ? Boolean(line.makeup?.current) : true));
  const { counts } = routing;
  const saving = false;
  const drawLine = (line) => (
    <RoutingLine key={line.key} line={line} saving={saving} pendingMakeup={line.makeup ? pendingMakeups[line.makeup.key] : undefined}
      assignments={assignments} actions={actions} partsFor={partsFor} countsOnItsOwn={countsOnItsOwn} extraCreditWrites={extraCreditWrites} />
  );
  const said = <div role="status" className={notice ? 'tw-notice tw-small' : 'tw-sr-only'} data-tone={notice?.tone} data-routing-notice>{notice?.text}</div>;
  if (byLine) return <div data-teams-routing={classId} style={{ marginTop: 6 }}><RoutesList lines={routing.lines} counts={counts} className={className} drawLine={drawLine} onRefresh={load} notice={said} /></div>;
  return (
    <div className="tw-stack" style={{ gap: 10, marginTop: 6, minWidth: 0 }} data-teams-routing={classId}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        Every MathMaster lesson and every TEAMS assignment of yours that no lesson goes to. For each: how it goes to TEAMS, Daily or Test, which TEAMS assignment it goes to, and its make-up rule. Unmatched items are first. A change is saved when you make it, and the next sync uses it.
      </p>
      <p className="tw-small" style={{ margin: 0 }} data-routing-counts>
        <strong>{counts.lessons} lesson{counts.lessons === 1 ? '' : 's'}</strong>: {counts.unmatched} unmatched, {counts.notSent} not sent. {counts.teamsOnly} TEAMS assignment{counts.teamsOnly === 1 ? '' : 's'} of yours with no lesson. {counts.withMakeup} with a make-up.
      </p>
      {!state?.matchesReviewedAt && <p className="tw-small tw-muted" style={{ margin: 0 }}>For suggested matches by name, use Match lessons below; a match saved here counts as reviewing them.</p>}
      <div className="tw-audit__toolbar tw-small">
        <label>
          Show
          <select className="tw-input" value={only} onChange={(event) => setOnly(event.target.value)} data-routing-filter>
            <option value="all">Everything ({routing.lines.length})</option>
            <option value="unmatched">Only unmatched ({routing.lines.filter((line) => line.unmatched).length})</option>
            <option value="makeups">Only with a make-up ({counts.withMakeup})</option>
          </select>
        </label>
        <button type="button" className="tw-btn tw-btn--sm" onClick={load}>Refresh</button>
      </div>
      {said}
      <div className="tw-route__head" aria-hidden="true"><span>MathMaster lesson, route and category</span><span>TEAMS assignment</span><span>Make-up rule</span></div>
      <ul className="tw-route__list" aria-label={`How ${className}'s lessons and TEAMS assignments are routed`}>
        {shown.map(drawLine)}
      </ul>
      {shown.length === 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>Nothing to show.</p>}
    </div>
  );
}
