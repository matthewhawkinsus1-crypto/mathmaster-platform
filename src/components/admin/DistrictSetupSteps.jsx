import { TEACHERS_DO_THE_REST, districtSetupSteps } from '../../platform/roles/districtSetup.js';

/*
 * "SET UP YOUR DISTRICT", at the top of a district administrator's Classes tab until the district has a teacher, a
 * class with one, and a student (docs/plans/2026-12-29-new-district-setup.md, section 3.1). It reads nothing: the
 * lists are the ones the tab holds.
 */
const card = { border: '1px solid var(--mm-primary-border)', borderRadius: 12, padding: '20px 22px', marginBottom: 20, textAlign: 'left', background: 'var(--mm-surface-tint)' };
const button = { minHeight: 44, padding: '0 14px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontSize: 'calc(14 * var(--mm-px))', fontWeight: 700, cursor: 'pointer' };
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderTop: '1px solid var(--mm-border-soft)', color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))', lineHeight: 1.5 };

export default function DistrictSetupSteps({ teachers, classes, students, onOpenForm }) {
  const steps = districtSetupSteps({ teachers, classes, students });
  if (!steps) return null;
  return (
    <section aria-labelledby="district-setup-title" style={card}>
      <h3 id="district-setup-title" style={{ margin: '0 0 10px', color: 'var(--mm-text-strong)' }}>Set up your district</h3>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {steps.map((step, index) => (
          <li key={step.id} style={row}>
            <span style={{ flex: '1 1 260px' }}>{index + 1}. <strong>{step.title}</strong> {step.text}</span>
            {step.done
              ? <span style={{ color: 'var(--mm-success-text)', fontWeight: 700 }}><span aria-hidden="true">✓ </span>Done</span>
              : step.waits
                ? <span style={{ color: 'var(--mm-text-muted)' }}>{step.waits}</span>
                : <button type="button" style={button} onClick={() => onOpenForm(step.id)}>{step.action}</button>}
          </li>
        ))}
        <li style={row}><span style={{ flex: '1 1 260px' }}>{steps.length + 1}. <strong>{TEACHERS_DO_THE_REST.title}</strong> {TEACHERS_DO_THE_REST.text}</span></li>
      </ol>
    </section>
  );
}
