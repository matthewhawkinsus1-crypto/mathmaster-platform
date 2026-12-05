import React, { useId, useState } from 'react';
import { TEAMS_STEPS_SHOWN } from '../../platform/student/teamsNextStepsModel.js';
import { teamsButton, teamsCard, teamsChip, teamsSmall } from './teamsGradeStyles.js';

/*
 * "YOUR NEXT STEPS": what to do now, and how far the grade can still go.
 *
 * Under the average on "My TEAMS grade". The best average the student can
 * still reach, the steps to the next grade up, and a short list of the work
 * that can raise the grade, each with the one button that opens it. The
 * student chooses the order: biggest boost, quickest, or closing soon.
 *
 * Presentational. Every number and the order of every list are the server's
 * (teamsNextStepsModel.js reads them and adds none). The choice of order is
 * a preference, kept on this device only; without storage the list simply
 * opens on the first order.
 *
 * A phone is the common case: one column at 390px, the three choices on one
 * line that wraps, every control at least 44px.
 */

const PATH_MEMORY = 'mm-teams-steps-path';
const remembered = () => {
  try { return window.localStorage.getItem(PATH_MEMORY); } catch { return null; }
};
const remember = (path) => {
  try { window.localStorage.setItem(PATH_MEMORY, path); } catch { /* a preference only */ }
};

function Step({ step, hidden, headingLevel, onAction }) {
  const Title = `h${headingLevel}`;
  // Work that closes today or tomorrow says so in a chip, in every order; the date is then not said twice.
  const facts = [step.effortLabel, step.urgentLabel ? null : step.closesLabel].filter(Boolean);
  return (
    <article data-teams-step={step.key} data-teams-step-kind={step.kind} style={{ ...teamsCard, display: 'grid', gap: 6 }}>
      <Title style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>
        {step.label}
      </Title>
      {step.gainLabel && !hidden && (
        <p data-teams-step-gain style={{ ...teamsSmall, fontWeight: 900, color: 'var(--mm-success-text)' }}>{step.gainLabel}</p>
      )}
      {(step.urgentLabel || facts.length > 0) && (
        <p data-teams-step-facts style={{ ...teamsSmall, color: 'var(--mm-text-muted)', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {step.urgentLabel && (
            <span data-teams-step-urgent style={{ padding: '3px 9px', borderRadius: 999, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', border: '1px solid var(--mm-warning-border-soft)' }}>
              {step.urgentLabel}
            </span>
          )}
          {facts.length > 0 && <span>{facts.join(' · ')}</span>}
        </p>
      )}
      {step.notes.map((note) => <p key={note} style={teamsSmall}>{note}</p>)}
      {onAction && (
        <div style={{ display: 'flex', marginTop: 6 }}>
          <button type="button" data-teams-step-open aria-label={step.action.ariaLabel || `${step.action.label}: ${step.label}`} style={{ ...teamsButton(true), flex: '0 1 auto' }} onClick={() => onAction(step.action, step)}>
            {step.action.label}
          </button>
        </div>
      )}
    </article>
  );
}

export default function TeamsNextSteps({ steps = null, hidden = false, onAction = null, headingLevel = 3 }) {
  const id = useId();
  const [path, setPath] = useState(() => remembered());
  const [all, setAll] = useState(false);
  if (!steps) return null;
  const Heading = `h${headingLevel}`;
  const active = steps.paths.some((entry) => entry.id === path) ? path : steps.defaultPath;
  const ordered = steps.stepsFor(active);
  const shown = all ? ordered : ordered.slice(0, TEAMS_STEPS_SHOWN);
  const choose = (next) => { setPath(next); remember(next); };

  return (
    <section data-teams-next-steps aria-labelledby={`${id}-heading`} style={{ marginTop: 12, display: 'grid', gap: 10 }}>
      {steps.best && !hidden && (
        <div data-teams-best style={{ ...teamsCard, background: 'var(--mm-success-subtle)', border: '1px solid var(--mm-success-border)' }}>
          <p style={{ margin: 0, fontSize: 'calc(17 * var(--mm-px))', fontWeight: 1000, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{steps.best.line}</p>
          <p style={{ ...teamsSmall, marginTop: 4 }}>{steps.best.explained}</p>
          {steps.best.askTeacher && <p data-teams-ask-teacher style={{ ...teamsSmall, marginTop: 4 }}>{steps.best.askTeacher}</p>}
          {/* "With your passes" (owner 2026-12-05): only when it is higher. */}
          {steps.best.passes && (
            <div data-teams-best-passes style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--mm-success-border)' }}>
              <p style={{ margin: 0, fontSize: 'calc(17 * var(--mm-px))', fontWeight: 1000, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{steps.best.passes.line}</p>
              <p data-teams-best-passes-how style={{ ...teamsSmall, marginTop: 4, overflowWrap: 'anywhere' }}>{steps.best.passes.how}</p>
              {steps.best.passes.buy && <p data-teams-best-passes-buy style={{ ...teamsSmall, marginTop: 4 }}>{steps.best.passes.buy}</p>}
            </div>
          )}
          {steps.goals.length > 0 && (
            <ul data-teams-goals style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gap: 8 }}>
              {steps.goals.map((goal) => (
                <li key={goal.target} data-teams-goal={goal.target} data-teams-goal-reachable={goal.reachable ? 'true' : 'false'} data-teams-goal-passes={goal.withPasses ? 'true' : undefined} style={{ ...teamsSmall }}>
                  <strong style={{ color: 'var(--mm-text-strong)' }}>{goal.line}</strong>
                  {goal.steps.length > 0 && <span>{`: ${goal.steps.join(', then ')}.`}</span>}
                </li>
              ))}
              {/* Each note once: "possible, not promised", or what to do when a goal is out of reach. */}
              {[...new Set(steps.goals.map((goal) => goal.note))].map((note) => (
                <li key={note} data-teams-goal-note style={{ ...teamsSmall, color: 'var(--mm-text-muted)' }}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {steps.hasSteps && (
        <>
          <Heading id={`${id}-heading`} style={{ margin: '4px 0 0', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Your next steps</Heading>
          <div role="group" aria-label="Order the steps by" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {steps.paths.map((entry) => (
              <button key={entry.id} type="button" data-teams-path={entry.id} aria-pressed={entry.id === active} onClick={() => choose(entry.id)} style={teamsChip(entry.id === active)}>
                {entry.label}
              </button>
            ))}
          </div>
          <p data-teams-path-explained style={{ ...teamsSmall, color: 'var(--mm-text-muted)' }}>{steps.paths.find((entry) => entry.id === active).explained}</p>
          <ol data-teams-steps style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {shown.map((step) => (
              <li key={step.key} style={{ minWidth: 0 }}>
                <Step step={step} hidden={hidden} headingLevel={Math.min(6, headingLevel + 1)} onAction={onAction} />
              </li>
            ))}
          </ol>
          {ordered.length > TEAMS_STEPS_SHOWN && (
            <div style={{ display: 'flex' }}>
              <button type="button" data-teams-steps-more aria-expanded={all} onClick={() => setAll((current) => !current)} style={{ ...teamsButton(false), flex: '0 1 auto' }}>
                {all ? 'Show fewer' : `Show ${ordered.length - TEAMS_STEPS_SHOWN} more`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
