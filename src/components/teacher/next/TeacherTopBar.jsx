/*
 * THE NEW VIEW'S TOP BAR (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 3.1): the class the teacher is working in, the tabs of the current
 * place, Find and the account menu. 52px, staying on screen, in place of the
 * classic header and class bar (217px before any content).
 *
 * THE ONE CLASS CHOOSER. It states the workspace's own class
 * (`activeClass`), the one every class-first screen already reads, and shows
 * on every screen. Real classes come first, by period; test classes last
 * (audit finding 5). A native select: the keyboard, a screen reader and a
 * phone each already know how to use one. "All classes" is offered only
 * where the screen can answer for all of them (app/screenScopes.js
 * `allowAllClasses`), as the classic class bar.
 */
import { useEffect, useRef } from 'react';
import { formatBuildStamp } from '../../../platform/runtime/buildInfo.js';
import { classToOpenOn, orderClassesForChooser, placeForTab } from '../../../platform/teacher/nextView/teacherPlaces.js';
import AssignmentsUnread from '../AssignmentsUnread.jsx';
import NoConnectionNote from '../../common/NoConnectionNote.jsx';
import '../teacherWorkspace.css';
import './teacherNext.css';

const ALL = '__all__';

export default function TeacherTopBar({
  activeTab, activeView = null, onSelectTab, classes = [], activeClassId = null, onSelectClass, onFind, allowAllClasses = true,
  user = {}, onClassicView, onAdministration = null, onLogout,
}) {
  const userLabel = user.displayName || user.name || user.email || '';
  const place = placeForTab(activeTab);
  const buildStamp = formatBuildStamp();
  const ordered = orderClassesForChooser(classes);
  const menuRef = useRef(null);
  const option = (entry) => (
    <option key={entry.classId} value={entry.classId}>{entry.name || entry.period}</option>
  );
  const chooseClass = (value) => {
    if (value === ALL) { onSelectClass({ classId: null, classPeriod: null }); return; }
    const chosen = classes.find((entry) => entry.classId === value);
    if (chosen) onSelectClass({ classId: chosen.classId, classPeriod: chosen.period || null });
  };
  // A one-class screen opened with no class chosen opens on a real class (teacherPlaces.js classToOpenOn).
  const openTab = (tabId, view = null) => {
    const scopedClass = classToOpenOn(tabId, classes, activeClassId);
    if (scopedClass) onSelectClass(scopedClass);
    onSelectTab(tabId, view);
  };
  const run = (action) => () => {
    if (menuRef.current) menuRef.current.open = false;
    action();
  };
  useEffect(() => {
    const close = (event) => {
      const menu = menuRef.current;
      if (!menu?.open) return;
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      // Tab out of the open menu closes it too: left open, it lay over the controls focus had moved on to.
      if (event.type !== 'keydown' && menu.contains(event.target)) return;
      menu.open = false;
      if (event.type === 'keydown') menu.querySelector('summary')?.focus();
    };
    const events = ['keydown', 'pointerdown', 'focusin'];
    events.forEach((name) => window.addEventListener(name, close));
    return () => events.forEach((name) => window.removeEventListener(name, close));
  }, []);

  return (
    <header className="tn-top">
      <label className="tn-class">
        <span className="tw-sr-only">Class</span>
        <select
          className="tn-class__select"
          value={activeClassId || ALL}
          onChange={(event) => chooseClass(event.target.value)}
        >
          {/* A screen that answers for one class only (Weekly Path, Pacing) does not offer "All classes" (finding 4). */}
          {allowAllClasses ? <option value={ALL}>All classes</option> : !activeClassId && <option value={ALL} disabled>Choose a class</option>}
          {ordered.classes.map(option)}
          {ordered.testClasses.length > 0 && (
            <optgroup label="Test classes">{ordered.testClasses.map(option)}</optgroup>
          )}
        </select>
      </label>

      <h1 className="tn-top__place">{place.label}</h1>
      {place.tabs.length > 1 && (
        <nav aria-label={`${place.label} screens`} className="tn-tabs">
          {place.tabs.map((entry) => (
            <button
              key={entry.key}
              type="button"
              className="tn-tab"
              aria-current={entry.id === activeTab && entry.view === activeView ? 'page' : undefined}
              onClick={() => openTab(entry.id, entry.view)}
            >
              {entry.label}
            </button>
          ))}
        </nav>
      )}

      <div className="tn-top__actions">
        <button type="button" className="tn-find" onClick={onFind} title="Find a student, class, assignment or screen">
          <span className="tn-icon" data-icon="find" aria-hidden="true" />
          <span className="tn-find__label">Find</span>
          <kbd className="tn-find__key">Ctrl K</kbd>
        </button>
        <details ref={menuRef} className="tn-menu">
          <summary className="tn-menu__button" aria-label="Account menu" title={userLabel || 'Account'}>
            <span className="tn-icon" data-icon="account" aria-hidden="true" />
          </summary>
          <div className="tn-menu__list">
            {userLabel && <div className="tn-menu__who">{userLabel}</div>}
            <button type="button" className="tn-menu__item" onClick={run(onClassicView)}>Classic view</button>
            {onAdministration && <button type="button" className="tn-menu__item" onClick={run(onAdministration)}>Administration</button>}
            <button type="button" className="tn-menu__item tn-menu__item--danger" onClick={run(onLogout)}>Log out</button>
            {/* Which build this browser is running: what support asks for first (classic: the foot of the sidebar). */}
            <div className="tn-menu__build" data-mathmaster-build={buildStamp.shortSha} title={buildStamp.detail}>{buildStamp.label}</div>
          </div>
        </details>
      </div>
      <NoConnectionNote className="tn-offline" />
      <AssignmentsUnread className="tn-offline" />
    </header>
  );
}
