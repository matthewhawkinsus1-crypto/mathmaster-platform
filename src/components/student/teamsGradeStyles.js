import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';

/*
 * The look "My TEAMS grade" shares with the parts that load after it (the
 * next steps and the what-if tool): the same card, button and small text as
 * MyTeamsGrade.jsx, every colour a theme token, every control at least 44px.
 */
export const teamsButton = (primary) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 16px', borderRadius: 10,
  fontWeight: 900, fontSize: 'calc(14 * var(--mm-px))', cursor: 'pointer', flex: '1 1 auto',
  border: `2px solid ${primary ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
});

export const teamsButtonOff = { background: 'var(--mm-surface-control-strong)', borderColor: 'var(--mm-surface-control-strong)', color: 'var(--mm-disabled-text)', cursor: 'not-allowed' };

export const teamsChip = (active) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX, padding: '9px 14px', borderRadius: 999,
  border: `2px solid ${active ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
  background: active ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: active ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
  fontWeight: 900, fontSize: 'calc(13 * var(--mm-px))', cursor: 'pointer',
});

export const teamsCard = {
  background: 'var(--mm-surface)', borderRadius: 12, border: '1px solid var(--mm-border)',
  padding: 14, textAlign: 'left', minWidth: 0,
};

export const teamsSmall = { margin: 0, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text)', overflowWrap: 'anywhere' };

export const teamsInput = (error) => ({
  boxSizing: 'border-box', width: '100%', maxWidth: 180, minHeight: MIN_TOUCH_TARGET_PX, padding: '8px 12px', borderRadius: 10,
  border: `2px solid ${error ? 'var(--mm-error-border)' : 'var(--mm-control-border)'}`,
  background: 'var(--mm-input-bg)', color: 'var(--mm-input-text)', fontFamily: 'inherit', fontSize: 'calc(16 * var(--mm-px))',
});
