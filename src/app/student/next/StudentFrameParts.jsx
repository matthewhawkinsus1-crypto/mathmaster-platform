/*
 * THE NEW STUDENT VIEW'S FRAME, ITS DRAWN PARTS: the rail, the bottom bar and
 * its More sheet, the Up place, the breadcrumb, the live chip, the points, the
 * full-screen button and the account (the build's slices 1b and 1c;
 * docs/plans/2026-12-14-student-view-design.md, "The one 'up a level'
 * place" and "The phone design"; the design check, sections 5 and 8).
 *
 * A later file: only StudentFrameChrome.js imports it, and that is fetched
 * by studentFrameSlot.js's folded lazy() on a device opted in while the
 * build's switch is on. With the switch off it is not emitted.
 *
 * These parts draw; they decide nothing. Which place is current and what the
 * Up place says come from studentFramePlaces.js (today's resolveBack), which
 * layout is drawn from studentFrameLayout.js, what an accommodation leaves
 * out from studentFrameSupport.js. Going somewhere is the caller's `onOpen`,
 * the same destination names today's StudentGlobalNav hands App.
 *
 * Every place is a real link to its own address (today's AX41), so a middle
 * click or a long press opens it in a new tab; a plain press stays in the
 * page. Icons are drawn, never emoji (the teacher view's audit: emoji drew
 * as empty boxes on a machine with no emoji font).
 */
import { useEffect, useRef, useState } from 'react';
import DOLCountdown from '../../../components/student/DOLCountdown.jsx';
import Dialog from '../../../ui/Dialog.jsx';
import { formatBuildStamp } from '../../../platform/runtime/buildInfo.js';
import { LEVEL, STUDENT_DESTINATION_DASHBOARD_MODE } from '../../../platform/student/navigationModel.js';
import { STUDENT_FRAME_PLACES, STUDENT_PHONE_BAR_PLACES } from '../../../platform/student/nextView/studentFramePlaces.js';

const ICON_PATHS = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  assignments: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  grades: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  mathPath: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H14a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5.5" /></>,
  rewards: <><rect x="3" y="8" width="18" height="13" rx="1" /><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1" /></>,
  secureExams: <><path d="M9 3h6l1 3H8z" /><rect x="5" y="5" width="14" height="16" rx="2" /><path d="M9 12l2 2 4-4" /></>,
  up: <path d="M15 5l-7 7 7 7" />,
  more: <g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></g>,
  fullScreen: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  leaveFullScreen: <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />,
  star: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
};

export function StudentFrameIcon({ name }) {
  return (
    <svg className="sv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'up' ? 2.4 : 2} aria-hidden="true" focusable="false">
      {ICON_PATHS[name]}
    </svg>
  );
}

// A press with a modifier, or not the main button, opens the address elsewhere, as the browser would.
const opensElsewhere = (event) => event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** What a place's count counts, for a screen reader: the eye has the place and the number. */
const countWords = (place, count) => (place === LEVEL.GRADES ? `${count === 1 ? 'way' : 'ways'} to raise your grade` : 'late or missing');

/** The places the phone's bar has no room for: they are in its More sheet. */
const PLACES_IN_MORE = STUDENT_FRAME_PLACES.filter((place) => !STUDENT_PHONE_BAR_PLACES.includes(place.id));

// `pathFor` is appUrl.js's studentPathFor, handed over by the shell's fold (frame.pathFor): imported here, it made the
// build split appUrl into a file of its own and name it in the entry's preload list, on every page, sign-in included.
const placeHref = (pathFor, id) => (pathFor ? pathFor({ dashboardMode: STUDENT_DESTINATION_DASHBOARD_MODE[id] }) : undefined);

/**
 * The places: the rail on a laptop or tablet, the bottom bar on a phone.
 * `counts` is the badge per place (Assignments: late or missing); an
 * accommodation that declutters draws none (studentFrameSupport.js).
 *
 * The bar's last item is More, a button for the sheet that holds the places
 * the bar has no room for (`onMore`, `moreOpen`). It is the current one while
 * the student is in one of those places.
 *
 * The current place's own link does nothing on that place itself, and leads
 * back to it from what is open below it (`onPlaceItself` false: a Test Cycle).
 */
export function StudentFramePlaces({ variant = 'rail', current = null, counts = {}, countBadges = true, onOpen = null, className = '', pathFor = null, onMore = null, moreOpen = false, onPlaceItself = true }) {
  const places = variant === 'bar' ? STUDENT_FRAME_PLACES.filter((place) => STUDENT_PHONE_BAR_PLACES.includes(place.id)) : STUDENT_FRAME_PLACES;
  const inMore = variant === 'bar' && PLACES_IN_MORE.some((place) => place.id === current);
  return (
    <nav aria-label="Student places" className={[variant === 'bar' ? 'sv-bar' : 'sv-rail', className].filter(Boolean).join(' ')} data-student-frame-places={variant}>
      {variant === 'rail' && <div className="sv-rail__mark" aria-hidden="true">M</div>}
      {places.map((place) => {
        const active = current === place.id;
        const count = countBadges ? Math.max(0, Number(counts[place.id]) || 0) : 0;
        return (
          <a
            key={place.id}
            href={placeHref(pathFor, place.id)}
            className="sv-place"
            data-place={place.id}
            aria-current={active ? 'page' : undefined}
            onClick={(event) => {
              if (opensElsewhere(event)) return;
              event.preventDefault();
              if (!active || !onPlaceItself) onOpen?.(place.id);
            }}
          >
            <StudentFrameIcon name={place.id} />
            <span className="sv-place__label">{place.label}</span>
            {count > 0 && (
              <span className="sv-badge" data-place-count={count}>
                <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
                <span className="mm-visually-hidden"> {count} {countWords(place.id, count)}</span>
              </span>
            )}
          </a>
        );
      })}
      {variant === 'bar' && onMore && (
        <button type="button" className="sv-place" data-place="more" aria-current={inMore ? 'page' : undefined} aria-haspopup="dialog" aria-expanded={moreOpen} onClick={onMore}>
          <StudentFrameIcon name="more" />
          <span className="sv-place__label">More</span>
        </button>
      )}
    </nav>
  );
}

/**
 * The one "up a level" place: the first thing in the top bar on every screen.
 * On a place it is the place's name with no arrow; below one it is a button
 * naming the level above (studentUpPlace).
 *
 * The design makes the place's name the page's heading. While today's screens
 * are drawn inside the frame they keep their own <h1> (slice 1b), so the name
 * is drawn as one only where the screen has none (`asHeading`): a page has one
 * heading at its top, not two. The new screens (slices 2 to 4) draw none of
 * their own, and the frame's becomes the heading.
 */
export function StudentUpPlace({ up, onUp = null, asHeading = false }) {
  if (!up) return null;
  if (up.kind !== 'up') {
    const Tag = asHeading ? 'h1' : 'span';
    return <Tag className="sv-up sv-up--place" data-student-up="place">{up.label}</Tag>;
  }
  return (
    <button type="button" className="sv-up" data-student-up={up.level} aria-label={up.name} onClick={() => onUp?.(up.level)}>
      <StudentFrameIcon name="up" />
      <span>{up.label}</span>
    </button>
  );
}

/** The whole path, laptop only, each crumb but the last a link; none for a student who declutters. */
export function StudentFrameBreadcrumb({ crumbs = [], onOpen = null }) {
  if (crumbs.length < 2) return null;
  return (
    <nav aria-label="You are here" className="sv-crumbs">
      <ol>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${crumb.level}-${index}`}>
              {last ? (
                <span aria-current="location">{crumb.label}</span>
              ) : (
                <button type="button" className="sv-crumbs__link" onClick={() => onOpen?.(crumb.level)}>{crumb.label}</button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * The live chip: the Warm-Up or exit ticket that is open now
 * (studentLiveSection.js), with its time left, one press from its questions.
 * On those questions it is words, not a button: there is nowhere to go.
 *
 * `showTime` is false for a student with no countdowns: it then says only that
 * the section is open. On a phone (`compact`) the time stands alone, and its
 * words are kept for a screen reader. The time is text that ticks, never a
 * live region, so nothing is read out each second.
 */
export function StudentLiveChip({ live, showTime = true, compact = false, onOpen = null }) {
  if (!live) return null;
  const timed = showTime && Boolean(live.endsAt);
  const quiet = compact && timed ? 'mm-visually-hidden' : undefined;
  const words = (
    <>
      <span className="sv-live__dot" aria-hidden="true" />
      <span className={quiet}>{live.label} open</span>
      {timed && <><span className={quiet} aria-hidden="true">·</span><b><DOLCountdown endsAt={live.endsAt} /></b><span className={quiet}>left</span></>}
    </>
  );
  if (live.here || !onOpen) return <span className="sv-live" data-student-live={live.kind}>{words}</span>;
  return (
    <button type="button" className="sv-live" data-student-live={live.kind} onClick={() => onOpen(live)}>
      {words}
      <span className="mm-visually-hidden">Go to {live.label}</span>
    </button>
  );
}

/** Class Points in the top bar: a number for the eye, "240 Class Points" for its name. */
export function StudentFramePoints({ points = null }) {
  if (!Number.isFinite(points)) return null;
  return (
    <span className="sv-points" role="img" aria-label={`${points} Class Points`} title="Class Points">
      <StudentFrameIcon name="star" />
      {points}
    </span>
  );
}

/**
 * Full screen, and the way out of it, in the same corner (studentFullScreen.js).
 * Where the browser refuses it, the button stays, focus with it, and the words
 * are under it until the student moves on from the button.
 */
export function StudentFullScreenButton({ on = false, onToggle = null }) {
  const button = useRef(null);
  const [refused, setRefused] = useState(false);
  const press = async () => {
    // Safari does not focus a button that is clicked, and it is leaving the button that takes the words away.
    button.current?.focus();
    // Taken away first, so a second refusal is read out too.
    setRefused(false);
    setRefused(await onToggle?.() === false);
  };
  return (
    <span className="sv-full">
      <button ref={button} type="button" className="sv-tool" data-student-full-screen={on ? 'on' : 'off'} aria-label={on ? undefined : 'Full screen'} title={on ? undefined : 'Full screen'} onClick={press} onBlur={() => setRefused(false)}>
        <StudentFrameIcon name={on ? 'leaveFullScreen' : 'fullScreen'} />
        {on && <span>Exit full screen</span>}
      </button>
      <span className="sv-full__refused" role="status">{refused && !on ? 'Full screen is not available here' : ''}</span>
    </span>
  );
}

/**
 * Log Out. Like today's identity bar (StudentIdentityBar.jsx), it asks first
 * while describeLogoutRisk (logoutGuard.js) says this device holds work that
 * has not been sent, and never blocks: "Log out anyway" is one press away.
 */
export function StudentLogOut({ onLogout = null, logoutRisk = null, buttonRef = null, className = 'sv-button' }) {
  const [confirming, setConfirming] = useState(false);
  const ownRef = useRef(null);
  const logoutRef = buttonRef || ownRef;
  const stayRef = useRef(null);
  // The queue drained while the question was open: nothing is at risk now.
  useEffect(() => { if (!logoutRisk) setConfirming(false); }, [logoutRisk]);
  if (!onLogout) return null;
  const pressLogout = () => {
    if (logoutRisk) setConfirming(true);
    else onLogout();
  };
  const stay = () => { setConfirming(false); logoutRef.current?.focus(); };
  return (
    <>
      <button ref={logoutRef} type="button" className={className} onClick={pressLogout} aria-haspopup={logoutRisk ? 'dialog' : undefined}>
        Log Out
      </button>
      {confirming && logoutRisk && (
        // Today's question, in the same shared Dialog: focus starts on the
        // safe action, Escape means "Stay", and focus returns to Log Out.
        <Dialog role="alertdialog" onClose={stay} initialFocusRef={stayRef} aria-labelledby="sv-logout-risk-message" data-logout-confirm="open" className="sv-account__confirm">
          <p id="sv-logout-risk-message">{logoutRisk.message}</p>
          <div className="sv-account__choices">
            <button ref={stayRef} type="button" className="sv-button sv-button--primary" onClick={stay}>Stay and let it send</button>
            <button type="button" className="sv-button" onClick={() => { setConfirming(false); onLogout(); }}>Log out anyway</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

/** Which build this device runs (BuildStamp.jsx's words): in the account panel and the More sheet. */
function StudentFrameBuild() {
  const stamp = formatBuildStamp();
  return <p className="sv-build" title={stamp.detail} data-mathmaster-build={stamp.shortSha}>{stamp.label}</p>;
}

const initialsOf = (name) => String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('') || 'S';

/**
 * The account button: the student's initials. On a laptop or tablet it opens
 * a panel with their name, class, Log Out and the build. On a phone those are
 * in the More sheet, so it opens that (`onOpenSheet`).
 */
export function StudentFrameAccount({ name = 'Student', context = '', onLogout = null, logoutRisk = null, onOpenSheet = null, sheetOpen = false }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const logoutRef = useRef(null);
  const close = () => { setOpen(false); buttonRef.current?.focus(); };
  return (
    <div className="sv-account">
      <button
        ref={buttonRef}
        type="button"
        className="sv-account__me"
        aria-label={`${name}${context ? `, ${context}` : ''}. Account and Log out`}
        aria-haspopup="dialog"
        aria-expanded={onOpenSheet ? sheetOpen : open}
        onClick={onOpenSheet || (() => setOpen((value) => !value))}
      >
        {initialsOf(name)}
      </button>
      {open && !onOpenSheet && (
        <>
          <div className="sv-away" aria-hidden="true" onClick={close} />
          <Dialog role="dialog" onClose={close} initialFocusRef={logoutRef} aria-label="Account" className="sv-account__panel" data-student-account="open">
            <p className="sv-account__who"><strong>{name}</strong>{context ? <span>{context}</span> : null}</p>
            <StudentLogOut onLogout={onLogout} logoutRisk={logoutRisk} buttonRef={logoutRef} />
            <StudentFrameBuild />
          </Dialog>
        </>
      )}
    </div>
  );
}

/**
 * The phone's More sheet (the picture p11): the places the bar has no room
 * for, the student's name, class and save status, Log Out and the build. It
 * sits on the bar. Escape, a press outside it or a place closes it, and focus
 * goes back to what opened it.
 */
export function StudentMoreSheet({ current = null, notes = {}, name = 'Student', context = '', save = null, onOpen = null, onClose = null, onLogout = null, logoutRisk = null, pathFor = null, className = '', onPlaceItself = true }) {
  return (
    <>
      <div className="sv-scrim" aria-hidden="true" onClick={onClose} />
      <Dialog role="dialog" onClose={onClose} aria-labelledby="sv-more-title" className={['sv-sheet', className].filter(Boolean).join(' ')} data-student-more="open">
        <h2 id="sv-more-title">More</h2>
        <div className="sv-sheet__card">
          {PLACES_IN_MORE.map((place) => (
            <a
              key={place.id}
              href={placeHref(pathFor, place.id)}
              className="sv-sheet__row"
              data-place={place.id}
              aria-current={current === place.id ? 'page' : undefined}
              onClick={(event) => {
                if (opensElsewhere(event)) return;
                event.preventDefault();
                onClose?.();
                if (current !== place.id || !onPlaceItself) onOpen?.(place.id);
              }}
            >
              <StudentFrameIcon name={place.id} />
              <span className="sv-sheet__words"><strong>{place.label}</strong>{notes[place.id] ? <span>{notes[place.id]}</span> : null}</span>
            </a>
          ))}
        </div>
        <div className="sv-sheet__card">
          <p className="sv-sheet__row sv-sheet__who">
            <span className="sv-sheet__words">
              <strong>{name}</strong>
              <span>{context}{context && save ? ' · ' : ''}{save ? <span className="sv-saved" data-save-tone={save.tone}>{save.tone === 'saved' ? '✓ ' : ''}{save.text}</span> : null}</span>
            </span>
          </p>
          <StudentLogOut onLogout={onLogout} logoutRisk={logoutRisk} className="sv-sheet__row sv-sheet__logout" />
        </div>
        <StudentFrameBuild />
      </Dialog>
    </>
  );
}
