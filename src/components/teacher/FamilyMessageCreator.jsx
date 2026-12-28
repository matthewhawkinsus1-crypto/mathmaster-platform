// Message a family: a quick message home that carries the student's plan.
// Plan: docs/plans/2026-12-08-family-message-creator.md.
//
// Who, why, send. The teacher picks one student or several of a class and a
// purpose; the server drafts one message per student, each with that
// student's own next steps and their due dates (the same answer the
// student's "My TEAMS grade" card gets). The teacher edits, then sends:
//
//   Text   one confirm for the batch, then the messages join the SchoolStatus
//          queue and the MathMaster extension sends them from the teacher's
//          own SchoolStatus, through window.mathmasterFamilyMessages (installed
//          here while this screen is open, as the Discipline Tracker does).
//          Test mode, and the check of what was really sent, are the queue's.
//   Email  a compose window opens in the teacher's own mail with the subject
//          and words filled in. The teacher chooses the recipient and presses
//          Send there, then says here whether it went.
//
// NOTHING LEAVES WITHOUT THE TEACHER'S PRESS, and every send is one Parent
// Contact, written by the server.
//
// A FAMILY READS ONLY ABOUT THEIR OWN CHILD. Before Outlook opens and before
// a text is queued, each message is checked here for another student's name
// (`bodyCheck`, with the class roster this screen is given). For an email
// this is the only place that can stop it: after Outlook opens, the teacher
// sends from there. A text is checked again on the server.
//
// A TEXT IS ONE LINE: a line break typed or pasted into a text becomes a
// space (`textBodyEdit`), and the server refuses a text with one.
//
// SELF-CONTAINED: it needs the teacher's classes and roster, nothing else.
// It loads its own settings, drafts and message states through one callable
// (`api`, platform/teacher/familyOutreachStore.js by default), so it mounts
// the same way in Parent Contact, in the new teacher view's Families →
// Contact, and behind a student page's "Contact family"
// (`initialClassId`, `initialStudentIds`, `initialPurpose`).
//
// The browser works out no grade and no step.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  OUTREACH_CHANNEL, PURPOSE_HAS_PLAN, PURPOSE_LABELS, TEXT_RESULT_WORDS, bodyCheck, cardsFromDrafts, composeLink, filterRoster, mergeMessages, messageStateView,
  messagesForList, messagesToWatch, newDraftId, outreachClasses, outreachRoster, planLine, readOutlookAverages, sendConfirm, settleNotice, startOutreachPolling,
  textBodyEdit, textModeBanner, inFlightKey,
} from '../../platform/teacher/familyOutreachModel.js';
import Dialog from '../../ui/Dialog.jsx';
import './familyMessageCreator.css';

const loadStore = () => import('../../platform/teacher/familyOutreachStore.js');
const problem = (reason) => String(reason?.message || reason || 'Something went wrong.').replace(/^FirebaseError:\s*/, '');
const EMPTY_SETTINGS = { signName: '', tutoring: '', emailOpensIn: 'outlookWeb' };

export default function FamilyMessageCreator({ classes = [], students = [], api = null, initialClassId = '', initialStudentIds = null, initialPurpose = 'plan', openWindow = null }) {
  const store = useRef(api ? Promise.resolve(api) : null);
  const storeApi = useCallback(() => { store.current = store.current || loadStore(); return store.current; }, []);
  const myClasses = useMemo(() => outreachClasses(classes), [classes]);
  const startStudents = useMemo(() => (Array.isArray(initialStudentIds) ? initialStudentIds.map(String) : []), [initialStudentIds]);
  const startClass = useMemo(() => {
    const ofStudent = startStudents.length ? students.find((entry) => String(entry.id || entry.studentId) === startStudents[0])?.classId : '';
    return [initialClassId, ofStudent, myClasses[0]?.classId].find((id) => id && myClasses.some((entry) => entry.classId === id)) || '';
  }, [initialClassId, startStudents, students, myClasses]);

  const [opened, setOpened] = useState(null);
  const [classId, setClassId] = useState(startClass);
  const [picked, setPicked] = useState(() => new Set(startStudents));
  const [query, setQuery] = useState('');
  const [purpose, setPurpose] = useState(initialPurpose);
  const [addPlan, setAddPlan] = useState(null);
  const [channel, setChannel] = useState(OUTREACH_CHANNEL.TEXT);
  const [cards, setCards] = useState([]);
  const [averages, setAverages] = useState(null);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirming, setConfirming] = useState(null);
  const cancelRef = useRef(null);

  const roster = useMemo(() => outreachRoster(students, classId), [students, classId]);
  const shown = useMemo(() => filterRoster(roster, query), [roster, query]);
  const classLabel = myClasses.find((entry) => entry.classId === classId)?.label || '';
  // The class's student records, for the check that a message names no other
  // student of the class; and the words every draft carries that are not one.
  const classStudents = useMemo(() => students.filter((entry) => String(entry?.classId ?? '') === String(classId)), [students, classId]);
  const classNames = myClasses.find((entry) => entry.classId === classId);
  const district = opened?.district || { channels: [], purposes: [], passing: 70, batchMax: 40 };
  const channelOf = (id) => district.channels.find((entry) => entry.id === id) || null;
  const purposes = district.purposes.length ? district.purposes : Object.keys(PURPOSE_LABELS);
  const textMode = opened?.textMode || 'off';
  const banner = opened && channelOf(OUTREACH_CHANNEL.TEXT) ? textModeBanner(textMode) : null;
  const includePlan = addPlan === null ? PURPOSE_HAS_PLAN[purpose] === true : addPlan;

  const refreshMessages = useCallback(async () => {
    try {
      const answer = await (await storeApi()).open();
      setMessages(Array.isArray(answer.messages) ? answer.messages : []);
      setOpened((current) => (current ? { ...current, textMode: answer.textMode } : current));
    } catch { /* the list catches up on the next look */ }
  }, [storeApi]);

  // Open: the teacher's settings, the district's choices, the switch, the recent texts.
  useEffect(() => {
    let closed = false;
    storeApi().then((calls) => calls.open()).then((answer) => {
      if (closed) return;
      setOpened(answer);
      setSettings({ ...EMPTY_SETTINGS, ...answer.settings });
      setMessages(Array.isArray(answer.messages) ? answer.messages : []);
      // The first use: ask for the name the messages are signed with.
      if (!answer.settings?.signName || !answer.settings?.tutoring) setSettingsOpen(true);
      const offered = (answer.district?.channels || []).map((entry) => entry.id);
      if (offered.length && (!offered.includes(OUTREACH_CHANNEL.TEXT) || answer.textMode === 'off')) setChannel(offered.includes(OUTREACH_CHANNEL.EMAIL) ? OUTREACH_CHANNEL.EMAIL : offered[0]);
    }).catch((reason) => { if (!closed) setError(problem(reason)); });
    return () => { closed = true; };
  }, [storeApi]);

  // The SchoolStatus extension works through this screen while it is open.
  const refreshRef = useRef(refreshMessages);
  refreshRef.current = refreshMessages;
  const listTimeZone = opened?.district?.timeZone || '';
  const listed = useMemo(() => messagesForList(messages), [messages]);
  const toSettle = settleNotice(messages);
  useEffect(() => {
    let undo = () => {};
    let closed = false;
    import('../../platform/teacher/familyMessageBridge.js').then(({ createFamilyMessageBridge, installFamilyMessageBridge }) => {
      // After each step the extension takes: the watched texts only, when there are any.
      if (!closed) undo = installFamilyMessageBridge(createFamilyMessageBridge({ onChange: () => (messagesToWatch(messagesRef.current).length ? lookAgainRef.current().catch(() => {}) : refreshRef.current()) }));
    }).catch(() => {});
    return () => { closed = true; undo(); };
  }, []);
  /*
   * WHILE A TEXT IS ON ITS WAY, LOOK AGAIN BY ITSELF, cheaply
   * (familyOutreachModel.js startOutreachPolling): only while this page is
   * visible, after 5 seconds, then 15, then every 60, and not at all once
   * nothing is on its way. Each look asks for the watched texts only
   * (`messageStates`), never the whole list.
   */
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const lookAgain = useCallback(async () => {
    const messageIds = messagesToWatch(messagesRef.current);
    if (!messageIds.length) return;
    const answer = await (await storeApi()).messageStates({ messageIds });
    setMessages((current) => mergeMessages(current, answer.messages));
    if (answer.textMode) setOpened((current) => (current ? { ...current, textMode: answer.textMode } : current));
  }, [storeApi]);
  const lookAgainRef = useRef(lookAgain);
  lookAgainRef.current = lookAgain;
  const watching = inFlightKey(messages);
  useEffect(() => {
    // Nothing on its way: no timer at all.
    if (!watching) return undefined;
    return startOutreachPolling({
      poll: lookAgain,
      visible: () => document.visibilityState === 'visible',
      onVisibility: (listener) => { document.addEventListener('visibilitychange', listener); return () => document.removeEventListener('visibilitychange', listener); },
      setTimer: (run, ms) => setTimeout(run, ms),
      clearTimer: (timer) => clearTimeout(timer),
    });
    // A watched text changed state: the waits start over at 5 seconds.
  }, [watching, lookAgain]);

  // A draft asked for before the class changed is not shown under the new class.
  const draftRequest = useRef(0);
  const changeClass = (id) => { draftRequest.current += 1; setClassId(id); setPicked(new Set()); setCards([]); setAverages(null); setQuery(''); setNotice(''); setError(''); };
  const toggle = (studentId) => setPicked((current) => {
    const next = new Set(current);
    if (next.has(studentId)) next.delete(studentId); else next.add(studentId);
    return next;
  });

  // "Below passing": the class Outlook's own rows. Nothing is worked out here.
  const pickBelowPassing = async () => {
    setBusy('outlook'); setError(''); setNotice('');
    try {
      const read = readOutlookAverages(await (await storeApi()).classOutlook({ classId }), district.passing);
      setAverages(read.averages);
      const inClass = new Set(roster.map((entry) => entry.studentId));
      const below = read.below.filter((id) => inClass.has(id)).slice(0, district.batchMax);
      setPicked(new Set(below));
      setNotice(below.length ? `${below.length} ${below.length === 1 ? 'student is' : 'students are'} below ${district.passing} in the gradebook, as last read.` : (read.reason || `No student of this class is below ${district.passing} in the gradebook, as last read.`));
    } catch (reason) { setError(problem(reason)); } finally { setBusy(''); }
  };

  const draft = useCallback(async (studentIds) => {
    const ids = [...studentIds];
    if (!classId || !ids.length) return;
    setBusy('draft'); setError(''); setNotice('');
    draftRequest.current += 1;
    const request = draftRequest.current;
    try {
      const answer = await (await storeApi()).draft({ classId, studentIds: ids, purpose, includePlan: addPlan });
      if (request !== draftRequest.current) return;
      const { cards: next, skipped, failed } = cardsFromDrafts(answer, roster);
      setCards(next);
      setNotice([
        skipped ? `${skipped} ${skipped === 1 ? 'student is' : 'students are'} not in this class and ${skipped === 1 ? 'was' : 'were'} left out.` : '',
        failed ? `${failed} ${failed === 1 ? 'message' : 'messages'} could not be drafted just now. Draft ${failed === 1 ? 'that student' : 'those students'} again.` : '',
      ].filter(Boolean).join(' '));
    } catch (reason) { if (request === draftRequest.current) setError(problem(reason)); } finally { setBusy(''); }
  }, [classId, purpose, addPlan, roster, storeApi]);

  // Opened for one student ("Contact family"): draft at once.
  const autoDrafted = useRef(false);
  useEffect(() => {
    if (autoDrafted.current || !opened || !startStudents.length || !classId) return;
    autoDrafted.current = true;
    draft(startStudents);
  }, [opened, startStudents, classId, draft]);

  const patchCard = (studentId, patch) => setCards((current) => current.map((card) => (card.studentId === studentId ? { ...card, ...(typeof patch === 'function' ? patch(card) : patch) } : card)));
  // A text is one line: a line break typed or pasted becomes a space.
  const editBody = (studentId, value) => patchCard(studentId, (card) => ({ bodies: { ...card.bodies, [channel]: channel === OUTREACH_CHANNEL.TEXT ? textBodyEdit(value) : value } }));
  const reset = (studentId) => patchCard(studentId, (card) => ({ bodies: { ...card.bodies, [channel]: String(card.server?.[channel]?.body ?? '') }, subject: card.server?.email?.subject || card.subject }));
  const remove = (studentId) => { setCards((current) => current.filter((card) => card.studentId !== studentId)); setPicked((current) => { const next = new Set(current); next.delete(studentId); return next; }); };

  const limit = channelOf(channel)?.maxLength || 480;
  const drafts = cards.filter((card) => card.status === 'draft' || card.status === 'refused');
  // Empty, too long, a line break in a text, or another student's name: not sent.
  const checkOf = (card) => bodyCheck(card.bodies[channel], limit, {
    channel, subject: card.subject, studentId: card.studentId, roster: classStudents, ignore: [settings.signName, classNames?.label, classNames?.name],
  });
  const sendable = drafts.filter((card) => !checkOf(card).blocked);
  const blocked = drafts.length - sendable.length;

  const sendTexts = async () => {
    const batch = confirming?.cards || [];
    setBusy('send'); setError('');
    try {
      const answer = await (await storeApi()).sendTexts({
        classId,
        messages: batch.map((card) => ({ studentId: card.studentId, draftId: card.draftId, purpose: card.purpose, contactCategory: card.contactCategory, subject: card.subject, body: card.bodies.text })),
      });
      const byStudent = new Map((answer.results || []).map((entry) => [entry.studentId, entry]));
      setCards((current) => current.map((card) => {
        const result = byStudent.get(card.studentId);
        if (!result) return card;
        const queued = result.status === 'queued' || result.status === 'alreadyQueued';
        // The server's own reason says what to do (which earlier text to settle, which name to take out).
        const says = result.status === 'refused' || result.status === 'inFlight' ? result.reason : '';
        return { ...card, status: queued ? 'queued' : 'refused', messageId: result.messageId || null, note: `${TEXT_RESULT_WORDS[result.status] || 'Not sent.'} ${says || ''}`.trim() };
      }));
      setConfirming(null);
      await refreshMessages();
    } catch (reason) { setError(problem(reason)); setConfirming(null); } finally { setBusy(''); }
  };

  const openEmail = (card) => {
    // Checked again at the press: nothing that names another student is handed to the teacher's mail.
    const check = checkOf(card);
    if (check.blocked) { patchCard(card.studentId, { note: check.block }); return; }
    const link = composeLink({ opensIn: settings.emailOpensIn, composeUrl: channelOf(OUTREACH_CHANNEL.EMAIL)?.composeUrl, subject: card.subject, body: card.bodies.email });
    (openWindow || ((url) => window.open(url, '_blank', 'noopener')))(link);
    patchCard(card.studentId, { status: 'opened', note: 'Choose the recipient in your mail and press Send there. Then say here whether it went.' });
  };
  const copy = async (card) => {
    try { await navigator.clipboard.writeText(card.bodies[channel]); patchCard(card.studentId, { note: 'Copied.' }); } catch { patchCard(card.studentId, { note: 'Copy did not work in this browser. Select the text and copy it.' }); }
  };
  const logEmail = async (card) => {
    setBusy(`log:${card.studentId}`); setError('');
    try {
      const answer = await (await storeApi()).logEmail({ classId, message: { studentId: card.studentId, draftId: card.draftId, purpose: card.purpose, contactCategory: card.contactCategory, subject: card.subject, body: card.bodies.email } });
      // The email had already gone, so it is recorded either way; a record that seems to name another student is marked.
      patchCard(card.studentId, { status: 'logged', note: answer?.flagged ? `Recorded in Parent Contacts as an email, marked to check: it may name another student${answer.otherStudentName ? ` (${answer.otherStudentName})` : ''}.` : 'Recorded in Parent Contacts as an email.' });
    } catch (reason) { patchCard(card.studentId, { note: problem(reason) }); } finally { setBusy(''); }
  };
  // Not sent after all: back to a draft, with a new id so a later send is its own message.
  const notSent = (card) => patchCard(card.studentId, { status: 'draft', note: 'Not recorded: nothing was sent.', draftId: newDraftId() });

  const resolve = async (message, action) => {
    setBusy(`resolve:${message.id}`); setError('');
    try { await (await storeApi()).resolveMessage({ messageId: message.id, action }); await refreshMessages(); } catch (reason) { setError(problem(reason)); } finally { setBusy(''); }
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    setBusy('settings'); setError('');
    try {
      const saved = await (await storeApi()).saveSettings(settings);
      setSettings({ ...EMPTY_SETTINGS, ...saved });
      setSettingsOpen(false);
      setNotice(cards.length ? 'Saved. Press Draft again to use it in these messages.' : 'Saved.');
    } catch (reason) { setError(problem(reason)); } finally { setBusy(''); }
  };

  const nameOf = (studentId) => roster.find((entry) => entry.studentId === studentId)?.name || students.find((entry) => String(entry.id || entry.studentId) === studentId)?.name || 'Student';
  const stateOf = (card) => (card.messageId ? messages.find((entry) => entry.id === card.messageId) : null);

  if (!myClasses.length) return <div className="mm-outreach"><p className="mm-outreach__meta">You have no classes yet.</p></div>;

  return <div className="mm-outreach">
    <div>
      <h3>Message a family</h3>
      <p className="mm-outreach__lede">A quick text or email about one student, with the plan MathMaster recommends to that student and each step's due date. Nothing is sent until you press Send.</p>
    </div>
    {banner && <p className={`mm-outreach__banner mm-outreach__banner--${banner.tone}`}>{banner.text}</p>}
    {error && <p role="alert" className="mm-outreach__error">{error}</p>}

    <details className="mm-outreach__panel" open={settingsOpen} onToggle={(event) => setSettingsOpen(event.currentTarget.open)}>
      <summary>Your name and tutoring times{settings.signName ? `: ${settings.signName}` : ''}</summary>
      <form className="mm-outreach__settings" onSubmit={saveSettings}>
        <label>Your name, as you sign it<input value={settings.signName} maxLength={80} placeholder="Ms. Exampleton" onChange={(event) => setSettings({ ...settings, signName: event.target.value })} /></label>
        <label>Tutoring times (left out when empty)<input value={settings.tutoring} maxLength={160} placeholder="Tuesday and Thursday, 4:15 to 5:00" onChange={(event) => setSettings({ ...settings, tutoring: event.target.value })} /></label>
        <label>Email opens in<select value={settings.emailOpensIn} onChange={(event) => setSettings({ ...settings, emailOpensIn: event.target.value })}><option value="outlookWeb">Outlook on the web</option><option value="mailto">My default mail app</option></select></label>
        <button type="submit" className="mm-outreach__button" disabled={busy === 'settings'}>{busy === 'settings' ? 'Saving…' : 'Save'}</button>
      </form>
    </details>

    <section className="mm-outreach__panel" aria-labelledby="outreach-who">
      <h4 id="outreach-who">1. Who</h4>
      <div className="mm-outreach__controls">
        <label>Class<select value={classId} onChange={(event) => changeClass(event.target.value)}>{myClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.label}{entry.name && entry.name !== entry.label ? ` · ${entry.name}` : ''}</option>)}</select></label>
        <label>Find a student<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a name" /></label>
        {/* From the district's gradebook, as last read: only where it is read (SCREENS_FOLLOW_DISTRICT). */}
        {!(globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict?.features.gradebookSync === false) && <button type="button" className="mm-outreach__button" onClick={pickBelowPassing} disabled={busy === 'outlook'}>{busy === 'outlook' ? 'Reading…' : `Tick students below ${district.passing}`}</button>}
        <button type="button" className="mm-outreach__button" onClick={() => setPicked(new Set())} disabled={!picked.size}>Clear</button>
      </div>
      {notice && <p className="mm-outreach__meta" role="status">{notice}</p>}
      <ul className="mm-outreach__roster" aria-label="Students of this class">
        {shown.map((entry) => <li key={entry.studentId}>
          <label><input type="checkbox" checked={picked.has(entry.studentId)} onChange={() => toggle(entry.studentId)} /><span>{entry.name}</span>{averages?.has(entry.studentId) && <span className={`mm-outreach__average${averages.get(entry.studentId) < district.passing ? ' mm-outreach__average--low' : ''}`}>{averages.get(entry.studentId)}</span>}</label>
        </li>)}
        {!shown.length && <li className="mm-outreach__meta">{roster.length ? 'No student matches.' : 'This class has no students yet.'}</li>}
      </ul>
      <p className="mm-outreach__meta">{picked.size} chosen{picked.size > district.batchMax ? `. Choose at most ${district.batchMax} at a time.` : ''}</p>
    </section>

    <section className="mm-outreach__panel" aria-labelledby="outreach-why">
      <h4 id="outreach-why">2. Why, and how it goes out</h4>
      <div className="mm-outreach__choices" role="group" aria-label="What the message is for">
        {purposes.map((id) => <button key={id} type="button" aria-pressed={purpose === id} onClick={() => { setPurpose(id); setAddPlan(null); }}>{PURPOSE_LABELS[id] || id}</button>)}
      </div>
      <label className="mm-outreach__check"><input type="checkbox" checked={includePlan} onChange={(event) => setAddPlan(event.target.checked)} />Add the student's plan: next steps, with their due dates</label>
      <div className="mm-outreach__choices" role="group" aria-label="How it is sent">
        {district.channels.map((entry) => <button key={entry.id} type="button" aria-pressed={channel === entry.id} onClick={() => setChannel(entry.id)}>{entry.label}</button>)}
      </div>
      <div className="mm-outreach__buttons">
        <button type="button" className="mm-outreach__button mm-outreach__button--primary" onClick={() => draft(picked)} disabled={!picked.size || picked.size > district.batchMax || busy === 'draft' || !opened}>
          {busy === 'draft' ? 'Drafting…' : `Draft ${picked.size || ''} ${picked.size === 1 ? 'message' : 'messages'}`.replace('  ', ' ')}
        </button>
        {cards.length > 0 && <span className="mm-outreach__meta">Drafting again replaces the messages below.</span>}
      </div>
    </section>

    {cards.length > 0 && <section className="mm-outreach__panel" aria-labelledby="outreach-send">
      <h4 id="outreach-send">3. Read, edit, send</h4>
      {cards.map((card) => {
        const check = checkOf(card);
        const queued = stateOf(card);
        const editable = card.status === 'draft' || card.status === 'refused';
        const view = queued ? messageStateView(queued) : null;
        const locked = card.status === 'queued' || card.status === 'logged';
        return <article key={card.studentId} className="mm-outreach__card" data-status={card.status}>
          <header className="mm-outreach__head"><strong>{card.name}</strong><span className="mm-outreach__meta">{planLine(card.plan)}</span></header>
          {channel === OUTREACH_CHANNEL.EMAIL && <label>Subject<input value={card.subject} maxLength={channelOf(OUTREACH_CHANNEL.EMAIL)?.subjectMaxLength || 150} disabled={!editable} onChange={(event) => patchCard(card.studentId, { subject: event.target.value })} /></label>}
          <label>Message to {card.firstName || card.name}'s family
            <textarea value={card.bodies[channel] ?? ''} disabled={locked || (card.status === 'opened')} onChange={(event) => editBody(card.studentId, event.target.value)} rows={channel === OUTREACH_CHANNEL.EMAIL ? 14 : 8} aria-describedby={`outreach-count-${card.studentId}`} />
          </label>
          <div className="mm-outreach__foot">
            <span id={`outreach-count-${card.studentId}`} className={`mm-outreach__count${check.over ? ' mm-outreach__count--over' : ''}`}>{check.count}{check.over ? ' · too long to send' : ''}</span>
            {check.warning && <span className="mm-outreach__warn">{check.warning}</span>}
          </div>
          {/* What stops this message from going: a line break in a text, or another student's name. */}
          {editable && (check.lineBreak || check.otherStudent) && <p role="alert" className="mm-outreach__error">{check.block}</p>}
          {card.note && <p className="mm-outreach__meta" role="status">{card.note}</p>}
          {view && <p className="mm-outreach__state" data-tone={view.tone}><strong>{view.words}</strong>{queued.reason ? ` · ${queued.reason}` : ''}{queued.mode === 'test' ? ' · test mode' : ''}</p>}
          <div className="mm-outreach__buttons">
            {/* A text that was refused (no district ID, test mode) can still go by email. */}
            {channel === OUTREACH_CHANNEL.EMAIL && (card.status === 'draft' || card.status === 'refused') && <button type="button" className="mm-outreach__button mm-outreach__button--primary" onClick={() => openEmail(card)} disabled={check.blocked}>Open in {settings.emailOpensIn === 'mailto' ? 'my mail app' : 'Outlook'}</button>}
            {card.status === 'opened' && <>
              <button type="button" className="mm-outreach__button mm-outreach__button--primary" onClick={() => logEmail(card)} disabled={busy === `log:${card.studentId}`}>I sent it</button>
              <button type="button" className="mm-outreach__button" onClick={() => notSent(card)}>I did not send it</button>
              <button type="button" className="mm-outreach__button" onClick={() => openEmail(card)}>Open it again</button>
            </>}
            {!locked && <button type="button" className="mm-outreach__button" onClick={() => copy(card)}>Copy message</button>}
            {(card.status === 'draft' || card.status === 'refused') && <button type="button" className="mm-outreach__button" onClick={() => reset(card.studentId)}>Reset</button>}
            {!locked && card.status !== 'opened' && <button type="button" className="mm-outreach__button" onClick={() => remove(card.studentId)}>Remove</button>}
          </div>
        </article>;
      })}
      {channel === OUTREACH_CHANNEL.TEXT && <div className="mm-outreach__buttons mm-outreach__send">
        <button type="button" className="mm-outreach__button mm-outreach__button--primary" disabled={!sendable.length || textMode === 'off' || busy === 'send'} onClick={() => setConfirming({ ...sendConfirm({ cards: sendable, textMode, classLabel, messages, timeZone: listTimeZone }), cards: sendable })}>
          Send {sendable.length || ''} {sendable.length === 1 ? 'text' : 'texts'}
        </button>
        {blocked > 0 && <span className="mm-outreach__meta">{blocked} {blocked === 1 ? 'message is empty, too long or names another student' : 'messages are empty, too long or name another student'}, and will not be sent.</span>}
        {textMode !== 'off' && <span className="mm-outreach__meta">Keep this screen open while the MathMaster extension sends them.</span>}
      </div>}
    </section>}

    {messages.length > 0 && <section className="mm-outreach__panel" aria-labelledby="outreach-recent">
      <h4 id="outreach-recent">Texts from the last {opened?.messagesDays || 18} days</h4>
      {/* A text that may have gone holds back any new text to that family until it is settled here. */}
      {toSettle && <p role="status" className="mm-outreach__banner">{toSettle}</p>}
      <ul className="mm-outreach__recent">
        {listed.map((message) => {
          const view = messageStateView(message);
          return <li key={message.id} data-tone={view.tone}>
            <span><strong>{nameOf(message.studentId)}</strong> · {PURPOSE_LABELS[message.purpose] || 'Message'}{message.mode === 'test' ? ' · test mode' : ''}</span>
            <span className="mm-outreach__state" data-tone={view.tone}><strong>{view.words}</strong>{message.reason && !view.expired ? ` · ${message.reason}` : ''}</span>
            <span className="mm-outreach__buttons">{view.actions.map((action) => <button key={action.id} type="button" className="mm-outreach__button" disabled={busy === `resolve:${message.id}`} onClick={() => resolve(message, action.id)}>{action.label}</button>)}</span>
          </li>;
        })}
      </ul>
    </section>}

    {confirming && <div className="mm-outreach__dialog-backdrop">
      {/* The shared accessible dialog: focus trap, Escape (not while queueing), focus back. Cancel has the focus first. */}
      <Dialog role="alertdialog" className="mm-outreach__dialog" aria-labelledby="outreach-confirm" onClose={() => setConfirming(null)} closeOnEscape={busy !== 'send'} initialFocusRef={cancelRef}>
        <h4 id="outreach-confirm">{confirming.title}</h4>
        {confirming.lines.map((line) => <p key={line}>{line}</p>)}
        <div className="mm-outreach__buttons">
          <button ref={cancelRef} type="button" className="mm-outreach__button" onClick={() => setConfirming(null)} disabled={busy === 'send'}>Cancel</button>
          <button type="button" className="mm-outreach__button mm-outreach__button--primary" onClick={sendTexts} disabled={busy === 'send'}>{busy === 'send' ? 'Queueing…' : confirming.yes}</button>
        </div>
      </Dialog>
    </div>}
  </div>;
}
