import React, { useEffect, useRef, useState } from 'react';
import {
  GOAL_IS_KEPT, NO_SKILLS_YET, OWN_WORDS_ARE_READ, OWN_WORDS_MAX_LENGTH, TEACHER_SEES_GOALS, WHEN_CHOICES, WHEN_WORDS, WILL_CHOICES, WILL_WORDS,
  describeGoal, describePastGoal, endOfGoalSetAt, goalRequest, newGoalDayLine, planSentence, saidNotNow, sayNotNow, skillChoices, targetChoices,
} from '../../../platform/student/studentGoalModel.js';
import { describeStudentErrorWords } from '../../../platform/student/studentErrorWords.js';
import * as liveGoals from '../../../services/studentGoalService.js';

// MY GOAL: pick a skill, how far, and a plan; see how it is going; see how it ended.
//
// On My Math Path's My Progress, for the signed-in student only: a teacher's view of a student's Path and the Path
// Simulator never draw it, so they never call a student's function. Off (every district, as shipped) it is not in the
// build at all (globalThis.__STUDENT_GOALS__, vite.config.js).
//
// EVERY CALL IS ASKED FOR ONCE. Opening the tab reads the goals; pressing "Set a goal" reads the suggestions; pressing
// "Set my goal" sets it. A call that fails says so and waits for the student: nothing here retries by itself. The one
// extra read is after a set that got no clear answer, to learn whether the goal was set after all.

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

const NO_CHOICE = Object.freeze({ skill: null, target: null, when: null, will: null, ownWords: '' });
const STEP_TITLE = { 1: 'Step 1 of 3: which skill?', 2: 'Step 2 of 3: how far?', 3: 'Step 3 of 3: my plan' };

function Choice({ name, checked, onChoose, children }) {
  return (
    <label style={checked ? { ...CHOICE, ...CHOSEN } : CHOICE}>
      <input type="radio" name={name} checked={checked} onChange={onChoose} style={{ width: 20, height: 20, margin: '1px 0 0', flex: '0 0 auto' }} />
      <span style={{ minWidth: 0 }}>{children}</span>
    </label>
  );
}

function RunningGoal({ goal, onPractice }) {
  const card = describeGoal(goal);
  return (
    <div data-goal-running>
      <h3 style={H3}>{card.name}</h3>
      <p style={TEXT}>Started at <strong>{card.started}</strong>. Now: <strong>{card.now}</strong>. My goal: <strong>{card.aim}</strong>.</p>
      {card.week && <p style={TEXT}>{card.week}</p>}
      <p style={TEXT}>My plan: {card.plan}</p>
      {card.ownWords && <p style={TEXT}>Why this matters to me: {card.ownWords}</p>}
      <p style={MUTED}>{card.lastDay} {card.newGoalDay}</p>
      {onPractice && <button type="button" onClick={() => onPractice(card.standard)} style={BUTTON}>Practice this skill</button>}
    </div>
  );
}

function PastGoals({ goals }) {
  return (
    <div data-goal-past style={{ marginTop: 18 }}>
      <h3 style={H3}>Past goals</h3>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
        {goals.map(describePastGoal).map((goal) => (
          <li key={goal.id} style={{ ...TEXT, margin: 0, padding: '10px 12px', border: '1px solid var(--mm-border-soft)', borderRadius: 10 }}>
            <strong>{goal.name}</strong>: {goal.result}. <span style={{ color: 'var(--mm-text-muted)' }}>Goal: {goal.aim}. {goal.dates}.</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MyGoalPanel({ studentId, onPractice = null, goals = liveGoals, clock = Date.now }) {
  const [attempt, setAttempt] = useState(0);
  const [mine, setMine] = useState({ status: 'loading' });
  // null: not choosing. 'finding': the suggestions are on their way. 1, 2, 3: the steps.
  const [step, setStep] = useState(null);
  const [offered, setOffered] = useState([]);
  const [choice, setChoice] = useState(NO_CHOICE);
  const [problem, setProblem] = useState(null);
  const [setting, setSetting] = useState(false);
  const [putAway, setPutAway] = useState(() => saidNotNow(studentId, clock()));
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
    goals.fetchMyGoals(studentId).then(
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

  const begin = async () => {
    if (busy.current) return;
    busy.current = true;
    setProblem(null);
    setStep('finding');
    try {
      const answer = await goals.fetchGoalSuggestions();
      if (gone.current) return;
      const skills = skillChoices(answer);
      setOffered(skills);
      setChoice(NO_CHOICE);
      if (skills.length) goTo(1);
      else { setStep(null); setProblem(NO_SKILLS_YET); }
    } catch (error) {
      console.warn('Goal suggestions could not load:', error);
      if (!gone.current) { setStep(null); setProblem(describeStudentErrorWords(error, { fallback: 'Skills for a goal could not be loaded.' }).text); }
    } finally {
      busy.current = false;
    }
  };

  const set = async () => {
    if (busy.current) return;
    busy.current = true;
    setSetting(true);
    setProblem(null);
    const show = (active) => { moved.current = true; setMine((current) => ({ ...current, active })); setStep(null); setChoice(NO_CHOICE); };
    try {
      const goal = await goals.setMyGoal(goalRequest(choice, { ownWordsAllowed: mine.ownWordsAllowed === true }));
      if (!gone.current) show(goal);
    } catch (error) {
      console.warn('The goal could not be set:', error);
      // The answer may have been lost after the goal was set, or a goal may be running from another device: ask, once.
      const now = await goals.fetchMyGoals(studentId).catch(() => null);
      if (gone.current) return;
      if (now?.active) show(now.active);
      else setProblem(describeStudentErrorWords(error, { fallback: 'Your goal could not be set.' }).text);
    } finally {
      busy.current = false;
      if (!gone.current) setSetting(false);
    }
  };

  // A district without goals: the screen is as if the panel did not exist.
  if (mine.status === 'none') return null;

  const running = mine.active || null;
  const past = mine.past || [];
  const choosing = typeof step === 'number';
  const notNow = () => { sayNotNow(studentId, clock()); moved.current = true; setPutAway(true); setProblem(null); };

  return (
    <section aria-labelledby="mm-my-goal" data-goal-panel style={CARD}>
      <h2 id="mm-my-goal" ref={title} tabIndex={-1} style={H2}>My goal</h2>
      {mine.status === 'loading' && <p style={MUTED}>Loading your goal…</p>}
      {mine.status === 'failed' && (
        <div role="alert" style={PROBLEM}>
          <span>{mine.text}</span>
          {mine.retry && <div style={ROW}><button type="button" onClick={() => setAttempt((value) => value + 1)} style={BUTTON}>Try again</button></div>}
        </div>
      )}
      {problem && <div role="alert" style={PROBLEM}>{problem}</div>}
      {running && <RunningGoal goal={running} onPractice={onPractice} />}

      {mine.status === 'ready' && !running && !choosing && putAway && (
        <button type="button" onClick={() => { moved.current = true; setPutAway(false); }} style={BUTTON}>Set a goal</button>
      )}
      {mine.status === 'ready' && !running && !choosing && !putAway && (
        <div data-goal-offer>
          <p style={TEXT}>Pick one skill to work on, how far to take it, and a plan.</p>
          <p style={NOTE}>{TEACHER_SEES_GOALS}</p>
          <div style={ROW}>
            <button type="button" onClick={begin} disabled={step === 'finding'} style={button(step === 'finding')}>{step === 'finding' ? 'Finding skills…' : 'Set a goal'}</button>
            <button type="button" onClick={notNow} disabled={step === 'finding'} style={button(step === 'finding')}>Not now</button>
          </div>
        </div>
      )}

      {choosing && !running && (
        <div data-goal-step={step}>
          <h3 ref={heading} tabIndex={-1} style={H3}>{STEP_TITLE[step]}</h3>
          {step === 1 && (
            <>
              <p style={NOTE}>{GOAL_IS_KEPT}</p>
              <fieldset style={FIELDSET}>
                <legend style={LEGEND}>I want to work on</legend>
                {offered.map((skill) => (
                  <Choice key={skill.standard} name="goal-skill" checked={choice.skill?.standard === skill.standard} onChoose={() => choose({ skill, target: null })}>
                    <strong>{skill.name}</strong>{skill.tag && ` (${skill.tag})`}<br />{skill.fact}
                  </Choice>
                ))}
              </fieldset>
              <div style={ROW}>
                <button type="button" onClick={() => goTo(2)} disabled={!choice.skill} style={button(!choice.skill)}>Next</button>
                <button type="button" onClick={stop} style={BUTTON}>Cancel</button>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <fieldset style={FIELDSET}>
                <legend style={LEGEND}>{choice.skill.name}</legend>
                {targetChoices(choice.skill).map(({ target, label, note }) => (
                  <Choice key={target} name="goal-target" checked={choice.target === target} onChoose={() => choose({ target })}>
                    <strong>{label}</strong>{note && <><br />{note}</>}
                  </Choice>
                ))}
              </fieldset>
              <div style={ROW}>
                <button type="button" onClick={() => goTo(3)} disabled={!choice.target} style={button(!choice.target)}>Next</button>
                <button type="button" onClick={() => goTo(1)} style={BUTTON}>Back</button>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <fieldset style={FIELDSET} disabled={setting}>
                <legend style={LEGEND}>When I…</legend>
                {WHEN_CHOICES.map((when) => <Choice key={when} name="goal-when" checked={choice.when === when} onChoose={() => choose({ when })}>{WHEN_WORDS[when]}</Choice>)}
              </fieldset>
              <fieldset style={FIELDSET} disabled={setting}>
                <legend style={LEGEND}>I will…</legend>
                {WILL_CHOICES.map((will) => <Choice key={will} name="goal-will" checked={choice.will === will} onChoose={() => choose({ will })}>{WILL_WORDS[will]}</Choice>)}
              </fieldset>
              {mine.ownWordsAllowed === true && (
                <><label style={{ ...TEXT, display: 'block' }}>
                  Why this matters to me (you can leave this empty)
                  <textarea aria-describedby="my-goal-own-words-note" value={choice.ownWords} maxLength={OWN_WORDS_MAX_LENGTH} disabled={setting} onChange={(event) => choose({ ownWords: event.target.value })} rows={2} style={{ display: 'block', boxSizing: 'border-box', width: '100%', minHeight: 60, marginTop: 6, padding: 10, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-text)', font: 'inherit' }} />
                </label>
                <p id="my-goal-own-words-note" style={NOTE}>{OWN_WORDS_ARE_READ}</p></>
              )}
              {choice.when && choice.will && <p style={TEXT}>My plan: {planSentence(choice)}</p>}
              <p style={NOTE}>{GOAL_IS_KEPT} {newGoalDayLine(endOfGoalSetAt(clock()))}</p>
              <div style={ROW}>
                <button type="button" onClick={set} disabled={setting || !choice.when || !choice.will} style={button(setting || !choice.when || !choice.will)}>{setting ? 'Setting your goal…' : 'Set my goal'}</button>
                <button type="button" onClick={() => goTo(2)} disabled={setting} style={button(setting)}>Back</button>
              </div>
            </>
          )}
        </div>
      )}
      {past.length > 0 && !choosing && <PastGoals goals={past} />}
    </section>
  );
}
