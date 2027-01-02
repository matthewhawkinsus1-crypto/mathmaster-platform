import React, { useEffect, useRef, useState } from 'react';
import { TEACHER_SEES_GOALS, WHEN_CHOICES, WHEN_WORDS, WILL_CHOICES, WILL_WORDS, planSentence, targetChoices } from '../../../platform/student/studentGoalModel.js';
import { describeStudentErrorWords } from '../../../platform/student/studentErrorWords.js';
import {
  LOOK_BACK_INTRO, NO_CYCLE_YET, ONE_CHANGE, ONE_GOAL, aimChoices, cycleGoalRequest, cycleLine, describeCycleGoal, kindChoices, lookBackComplete, lookBackLine,
  lookBackStart, skillsOffered,
} from './cycleGoalModel.js';
import * as liveCycle from './cycleGoalService.js';

// MY GOAL, IN MY CLASS'S GOAL CYCLE: see the cycle; set one goal of a kind my teacher left on; see how it is going,
// counted from my own records, and what my teacher and I agreed; look back on it at the end.
//
// Drawn in place of the earlier "My goal" panel only in a build with goal cycles on (globalThis.__GOAL_CYCLES__,
// vite.config.js; goalPanelSlot.js chooses). For the signed-in student only, like that panel.
//
// EVERY CALL IS ASKED FOR ONCE. Opening the tab reads the cycle; "Set my goal" and "Save my look back" each send one
// call and then read the cycle again. A call that fails says so and waits for the student: nothing retries by itself.

const CARD = { boxSizing: 'border-box', minWidth: 0, padding: 18, border: '1px solid var(--mm-border-soft)', borderRadius: 16, background: 'var(--mm-surface)', textAlign: 'left' };
const TEXT = { margin: '0 0 10px', color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.6, overflowWrap: 'anywhere' };
const MUTED = { ...TEXT, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' };
const H2 = { margin: '0 0 12px', fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text-strong)' };
const H3 = { margin: '0 0 8px', fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text-strong)' };
const NOTE = { ...TEXT, padding: '10px 12px', border: '1px solid var(--mm-tint-border)', borderRadius: 10, background: 'var(--mm-surface-tint)' };
const BUTTON = { minHeight: 44, minWidth: 44, padding: '10px 16px', border: '1px solid var(--mm-tint-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 850, cursor: 'pointer' };
/** A button that cannot be pressed yet looks it: in words' colour and a dashed edge, not by opacity (it stays readable). */
const button = (disabled) => (disabled ? { ...BUTTON, color: 'var(--mm-text-muted)', border: '1px dashed var(--mm-tint-border)', cursor: 'default' } : BUTTON);
const ROW = { display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 };
const FIELDSET = { margin: '0 0 14px', padding: 0, border: 0, minWidth: 0 };
const LEGEND = { padding: 0, marginBottom: 8, fontWeight: 850, color: 'var(--mm-text-strong)' };
const CHOICE = { display: 'flex', alignItems: 'flex-start', gap: 10, minHeight: 44, boxSizing: 'border-box', padding: '10px 12px', marginBottom: 8, border: '1px solid var(--mm-border-soft)', borderRadius: 10, cursor: 'pointer', color: 'var(--mm-text)', overflowWrap: 'anywhere' };
const CHOSEN = { border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)' };
const PROBLEM = { ...TEXT, padding: '10px 12px', borderRadius: 10, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' };
const LIST = { listStyle: 'none', margin: '0 0 10px', padding: 0, display: 'grid', gap: 8 };
const ITEM = { ...TEXT, margin: 0, padding: '10px 12px', border: '1px solid var(--mm-border-soft)', borderRadius: 10 };

const NO_CHOICE = Object.freeze({ kind: null, aim: null, skill: null, target: null, when: null, will: null });
const STEP_TITLE = { 1: 'Step 1 of 3: what kind of goal?', 2: 'Step 2 of 3: my goal', 3: 'Step 3 of 3: my plan' };

function Choice({ name, checked, onChoose, children }) {
  return (
    <label style={checked ? { ...CHOICE, ...CHOSEN } : CHOICE}>
      <input type="radio" name={name} checked={checked} onChange={onChoose} style={{ width: 20, height: 20, margin: '1px 0 0', flex: '0 0 auto' }} />
      <span style={{ minWidth: 0 }}>{children}</span>
    </label>
  );
}

function GoalCard({ goal, onPractice }) {
  const card = describeCycleGoal(goal);
  return (
    <div data-cycle-goal={card.running ? 'running' : 'ended'}>
      <h3 style={H3}>{card.sentence}</h3>
      {card.result && <p style={TEXT}>How it ended: <strong>{card.result}</strong>.</p>}
      {card.figure && <p style={TEXT} data-cycle-goal-figure>{card.running ? 'So far: ' : ''}{card.figure}</p>}
      {card.source && <p style={MUTED}>{card.source}</p>}
      <p style={TEXT}>My plan: {card.plan}</p>
      {card.conferences.length > 0 && (
        <>
          <h4 style={{ ...H3, fontSize: 'calc(14 * var(--mm-px))' }}>Talks with my teacher</h4>
          <ul style={LIST} data-cycle-goal-conferences>
            {card.conferences.map((conference) => <li key={conference.number} style={ITEM}>{conference.line}</li>)}
          </ul>
        </>
      )}
      <p style={MUTED}>Set on {card.setOn}.</p>
      {card.running && card.standard && onPractice && <button type="button" onClick={() => onPractice(card.standard)} style={BUTTON}>Practice this skill</button>}
    </div>
  );
}

function LookBack({ goal, saving, onSave }) {
  const { mine, choices } = goal.lookBack;
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState(() => lookBackStart(mine));
  const heading = useRef(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus?.();
  });
  const show = (next) => { moved.current = true; setAnswers(lookBackStart(mine)); setOpen(next); };
  const save = async () => { if (await onSave(goal.id, answers)) show(false); };
  return (
    <div data-cycle-look-back style={{ marginTop: 14 }}>
      <h3 ref={heading} tabIndex={-1} style={H3}>Looking back</h3>
      {!open && mine && <p style={TEXT}>{lookBackLine(mine)}</p>}
      {!open && <button type="button" onClick={() => show(true)} style={BUTTON}>{mine ? 'Change my answers' : 'Look back on my goal'}</button>}
      {open && (
        <>
          <p style={TEXT}>{LOOK_BACK_INTRO}</p>
          {Object.entries(choices).map(([key, { question, options }]) => (
            <fieldset key={key} style={FIELDSET} disabled={saving}>
              <legend style={LEGEND}>{question}</legend>
              {options.map(({ value, label }) => (
                <Choice key={value} name={`look-back-${goal.id}-${key}`} checked={answers[key] === value} onChoose={() => setAnswers((current) => ({ ...current, [key]: value }))}>{label}</Choice>
              ))}
            </fieldset>
          ))}
          <div style={ROW}>
            <button type="button" onClick={save} disabled={saving || !lookBackComplete(answers)} style={button(saving || !lookBackComplete(answers))}>{saving ? 'Saving…' : 'Save my look back'}</button>
            <button type="button" onClick={() => show(false)} disabled={saving} style={button(saving)}>Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function MyCycleGoalPanel({ studentId, onPractice = null, goals = liveCycle }) {
  const [attempt, setAttempt] = useState(0);
  const [mine, setMine] = useState({ status: 'loading' });
  const [step, setStep] = useState(null);
  const [choice, setChoice] = useState(NO_CHOICE);
  const [problem, setProblem] = useState(null);
  const [said, setSaid] = useState(null);
  const [working, setWorking] = useState(false);
  // Read by the handlers: a second press arrives before the disabled button is drawn.
  const busy = useRef(false);
  const gone = useRef(false);
  // What was pressed goes away with the change it makes, so the keyboard and the screen reader are taken to what
  // replaced it: the step's heading, or the panel's.
  const heading = useRef(null);
  const title = useRef(null);
  const moved = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => { gone.current = true; };
  }, []);

  useEffect(() => {
    let left = false;
    setMine({ status: 'loading' });
    goals.fetchMyCycle(studentId).then(
      (answer) => { if (!left) setMine(answer ? { status: 'ready', ...answer } : { status: 'none' }); },
      (error) => {
        console.warn('My goal could not load:', error);
        if (!left) setMine({ status: 'failed', ...describeStudentErrorWords(error, { fallback: 'Your goal could not be loaded.' }) });
      },
    );
    return () => { left = true; };
  }, [goals, studentId, attempt]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    (heading.current || title.current)?.focus?.();
  });

  const goTo = (next) => { moved.current = true; setStep(next); };
  const choose = (part) => setChoice((current) => ({ ...current, ...part }));
  const stop = () => { goTo(null); setProblem(null); setChoice(NO_CHOICE); };

  /** One call, then the cycle read again so the card, its figure and the look back are the server's. */
  const send = async (call, { fallback, done }) => {
    if (busy.current) return false;
    busy.current = true;
    setWorking(true);
    setProblem(null);
    setSaid(null);
    let sent = false;
    try {
      await call();
      sent = true;
    } catch (error) {
      console.warn(fallback, error);
      if (!gone.current) setProblem(describeStudentErrorWords(error, { fallback }).text);
    }
    // After a failure too: the answer may have been lost after the change was made.
    const now = await goals.fetchMyCycle(studentId).catch(() => null);
    busy.current = false;
    if (gone.current) return sent;
    if (now) setMine({ status: 'ready', ...now });
    if (sent) { setSaid(done); setChoice(NO_CHOICE); moved.current = true; setStep(null); }
    setWorking(false);
    return sent;
  };
  const set = () => send(() => goals.setMyCycleGoal(cycleGoalRequest(choice)), { fallback: 'Your goal could not be set.', done: 'Your goal is set.' });
  const lookBack = (goalId, answers) => send(() => goals.reflectOnMyGoal({ goalId, ...answers }), { fallback: 'Your look back could not be saved.', done: 'Your look back is saved.' });

  // A district without goals: the screen is as if the panel did not exist.
  if (mine.status === 'none') return null;

  const ready = mine.status === 'ready';
  const current = mine.goal || null;
  const running = current?.status === 'active';
  const offered = ready ? kindChoices(mine.choices) : [];
  const choosing = typeof step === 'number';
  const skills = skillsOffered(mine.choices);
  const aims = choice.kind && choice.kind !== 'skill' ? aimChoices(choice.kind, mine.choices) : [];
  const stepTwoDone = choice.kind === 'skill' ? Boolean(choice.skill && choice.target) : choice.aim !== null;

  return (
    <section aria-labelledby="mm-my-goal" data-goal-panel data-cycle-goal-panel style={CARD}>
      <h2 id="mm-my-goal" ref={title} tabIndex={-1} style={H2}>My goal</h2>
      {mine.status === 'loading' && <p style={MUTED}>Loading your goal…</p>}
      {mine.status === 'failed' && (
        <div role="alert" style={PROBLEM}>
          <span>{mine.text}</span>
          {mine.retry && <div style={ROW}><button type="button" onClick={() => setAttempt((value) => value + 1)} style={BUTTON}>Try again</button></div>}
        </div>
      )}
      {problem && <div role="alert" style={PROBLEM}>{problem}</div>}
      <div role="status" aria-live="polite">{said && <p style={NOTE}>{said}</p>}</div>
      {ready && !mine.cycle && <p style={TEXT} data-cycle-none>{NO_CYCLE_YET}</p>}
      {ready && mine.cycle && <p style={MUTED} data-cycle-line>{cycleLine(mine.cycle)}</p>}

      {ready && current && !choosing && <GoalCard goal={current} onPractice={onPractice} />}
      {ready && current?.lookBack?.open && !choosing && <LookBack key={`${current.id}:${current.lookBack.mine?.at || 0}`} goal={current} saving={working} onSave={lookBack} />}

      {ready && mine.cycle && !choosing && offered.length > 0 && (
        <div data-cycle-goal-offer style={{ marginTop: 14 }}>
          {!current && <p style={TEXT}>Pick one goal for this cycle, and a plan.</p>}
          <p style={NOTE}>{TEACHER_SEES_GOALS}</p>
          <p style={MUTED}>{running ? ONE_CHANGE : ONE_GOAL}</p>
          <div style={ROW}>
            <button type="button" onClick={() => { setProblem(null); setSaid(null); setChoice(NO_CHOICE); goTo(1); }} style={BUTTON}>{running ? 'Change my goal' : current ? 'Set a new goal' : 'Set a goal'}</button>
          </div>
        </div>
      )}

      {choosing && (
        <div data-cycle-goal-step={step}>
          <h3 ref={heading} tabIndex={-1} style={H3}>{STEP_TITLE[step]}</h3>
          {step === 1 && (
            <>
              <fieldset style={FIELDSET}>
                <legend style={LEGEND}>I want to</legend>
                {offered.map(({ kind, label, note }) => (
                  <Choice key={kind} name="cycle-goal-kind" checked={choice.kind === kind} onChoose={() => choose({ kind, aim: null, skill: null, target: null })}>
                    <strong>{label}</strong><br />{note}
                  </Choice>
                ))}
              </fieldset>
              <div style={ROW}>
                <button type="button" onClick={() => goTo(2)} disabled={!choice.kind} style={button(!choice.kind)}>Next</button>
                <button type="button" onClick={stop} style={BUTTON}>Cancel</button>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              {choice.kind === 'skill' ? (
                <>
                  <fieldset style={FIELDSET}>
                    <legend style={LEGEND}>I want to work on</legend>
                    {skills.map((skill) => (
                      <Choice key={skill.standard} name="cycle-goal-skill" checked={choice.skill?.standard === skill.standard} onChoose={() => choose({ skill, target: null })}>
                        <strong>{skill.name}</strong>{skill.tag && ` (${skill.tag})`}<br />{skill.fact}
                      </Choice>
                    ))}
                  </fieldset>
                  {choice.skill && (
                    <fieldset style={FIELDSET}>
                      <legend style={LEGEND}>How far?</legend>
                      {targetChoices(choice.skill).map(({ target, label, note }) => (
                        <Choice key={target} name="cycle-goal-target" checked={choice.target === target} onChoose={() => choose({ target })}>
                          <strong>{label}</strong>{note && <><br />{note}</>}
                        </Choice>
                      ))}
                    </fieldset>
                  )}
                </>
              ) : (
                <fieldset style={FIELDSET}>
                  <legend style={LEGEND}>My goal is to</legend>
                  {aims.map(({ aim, label }) => (
                    <Choice key={aim} name="cycle-goal-aim" checked={choice.aim === aim} onChoose={() => choose({ aim })}>{label}</Choice>
                  ))}
                </fieldset>
              )}
              <div style={ROW}>
                <button type="button" onClick={() => goTo(3)} disabled={!stepTwoDone} style={button(!stepTwoDone)}>Next</button>
                <button type="button" onClick={() => goTo(1)} style={BUTTON}>Back</button>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <fieldset style={FIELDSET} disabled={working}>
                <legend style={LEGEND}>When I…</legend>
                {WHEN_CHOICES.map((when) => <Choice key={when} name="cycle-goal-when" checked={choice.when === when} onChoose={() => choose({ when })}>{WHEN_WORDS[when]}</Choice>)}
              </fieldset>
              <fieldset style={FIELDSET} disabled={working}>
                <legend style={LEGEND}>I will…</legend>
                {WILL_CHOICES.map((will) => <Choice key={will} name="cycle-goal-will" checked={choice.will === will} onChoose={() => choose({ will })}>{WILL_WORDS[will]}</Choice>)}
              </fieldset>
              {choice.when && choice.will && <p style={TEXT}>My plan: {planSentence(choice)}</p>}
              <div style={ROW}>
                <button type="button" onClick={set} disabled={working || !choice.when || !choice.will} style={button(working || !choice.when || !choice.will)}>{working ? 'Setting your goal…' : 'Set my goal'}</button>
                <button type="button" onClick={() => goTo(2)} disabled={working} style={button(working)}>Back</button>
              </div>
            </>
          )}
        </div>
      )}

      {ready && (mine.earlier || []).length > 0 && !choosing && (
        <div data-cycle-goal-earlier style={{ marginTop: 18 }}>
          <h3 style={H3}>Earlier in this cycle</h3>
          <ul style={LIST}>
            {mine.earlier.map(describeCycleGoal).map((goal) => (
              <li key={goal.id} style={ITEM}><strong>{goal.sentence}</strong>: {goal.result || 'Running'}. <span style={{ color: 'var(--mm-text-muted)' }}>{goal.figure}</span></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
