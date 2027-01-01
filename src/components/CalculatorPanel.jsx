import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { bindMathFieldFocusHandoff } from '../platform/interaction/mathFieldFocusHandoff.js';
import '../platform/math/mathliveRuntime.js';
import { dropTypingTraps } from '../platform/math/mathInlineShortcuts.js';
import { getCalculatorButtonsForMode, getCalculatorDrawerLabel } from '../platform/policies/calculatorPolicy';
import { evaluateCalculatorExpressionExact, groupBuiltFractions } from '../platform/policies/calculatorExpression';
import {
  calculatorCornerPosition, clampCalculatorPosition, nextCalculatorCorner, nudgeCalculatorPosition, settleCalculatorPosition,
} from './calculatorPanelGeometry.js';
import { nextDivisionKeypadStep } from './calculatorKeypadFlow.js';
import { typedFractionKeyStep, typedFractionValueStep } from '../platform/math/typedFractionEntry.js';
import { climbToDepth } from '../platform/math/typedRootEntry.js';
import { insertIntoPower, rejoinDigitExponent, typedExponentKeyStep } from '../platform/math/typedExponentEntry.js';
import { revealMathFieldHost } from '../platform/layout/pinchZoomReveal.js';
import { identityStackOffset } from '../platform/layout/stickyReveal.js';
import CalculatorIcon from './common/CalculatorIcon.jsx';
import { calculatorButtonsFor, calculatorErrorMessage, calculatorResultAnnouncement, deleteKeyClearsError, keypadGraphingNote, typedKeyReplacesPlaceholder, valueWithoutPlaceholder } from './calculatorKeys.js';

export { evaluateCalculatorExpression } from '../platform/policies/calculatorExpression';

const calculatorButtonsForPolicy = (mode) => calculatorButtonsFor(getCalculatorButtonsForMode(mode));

const expressionFromMathField = (mathField, fallback = '') => {
  try {
    const ascii = mathField?.getValue?.('ascii-math');
    // Each built fraction stays one factor (groupBuiltFractions).
    if (String(ascii ?? '').trim()) return groupBuiltFractions(String(ascii).trim());
  } catch {
    // Fall through to the visible value if this MathLive build cannot emit ASCIIMath.
  }
  return String(fallback ?? '').trim();
};

export const CalculatorPanel = ({
  policy,
  onCalculatorOpened,
  estimationRequired = false,
  onEstimationComplete,
  open: controlledOpen = null,
  onOpenChange = null,
  showLauncher = true,
  launcherStyle = null,
  // True where the keypad stands in for a graphing calculator that could not
  // load (QuestionEngine); it says so instead of offering graphs (W6-4).
  graphingUnavailable = false,
}) => {
  const graphingNote = keypadGraphingNote({ mode: policy?.mode, graphingUnavailable });
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen == null ? internalOpen : Boolean(controlledOpen);
  const setOpen = useCallback((nextValue) => {
    const next = typeof nextValue === 'function' ? Boolean(nextValue(isOpen)) : Boolean(nextValue);
    if (controlledOpen == null) setInternalOpen(next);
    onOpenChange?.(next);
  }, [controlledOpen, isOpen, onOpenChange]);
  const [estimate, setEstimate] = useState('');
  const [estimateUnlocked, setEstimateUnlocked] = useState(!estimationRequired);
  const [display, setDisplay] = useState('0');
  // The exact fraction for the result on screen (calculatorExpression.js
  // evaluateCalculatorExpressionExact). Shown only while the display still
  // holds that result, so any further typing hides it.
  const [exactResult, setExactResult] = useState(null);
  // What the calculator could not read, shown under "Error" while the display
  // still holds it (TOOL-8) and said by the result announcement.
  const [errorText, setErrorText] = useState('');
  // What "=" (or Enter) produced, said once in a polite region. The count makes
  // the same answer twice in a row a new announcement.
  const [resultAnnouncement, setResultAnnouncement] = useState({ text: '', count: 0 });
  const announceResult = useCallback((outcome) => {
    setResultAnnouncement((current) => ({ text: calculatorResultAnnouncement(outcome), count: current.count + 1 }));
  }, []);
  const [panelPosition, setPanelPosition] = useState(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterCalculatorPlace?.position ?? null : null);
  const mathFieldRef = useRef(null);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const toggleRef = useRef(null);
  // Whatever opened the panel (the launcher, or the work bar's Calculator
  // button when the panel is controlled), so closing it by keyboard hands
  // focus back instead of dropping it on <body>.
  const openerRef = useRef(null);
  const cornerRef = useRef('bottom-right');
  const [moveAnnouncement, setMoveAnnouncement] = useState('');
  const moveHelpId = useId();
  // True while the cursor sits in the denominator a ÷ press created.
  const divisionPendingRef = useRef(false);
  // The same question for a `/` typed on a keyboard (typedFractionEntry.js):
  // 6/3+1 is (6/3) + 1 = 3, not 6/(3 + 1) = 1.5.
  const typedFractionRef = useRef(null);
  const typedExponentRef = useRef(null);
  // True while the field shows only the panel's own "0" (on opening, after
  // Clear) or "Error". The keypad already replaces it; a typed key now does
  // too, so "(2+3" after Clear is (2+3), not 0(2+3) = 0.
  const placeholderShownRef = useRef(true);
  // Text after the placeholder "0" or "Error" (calculatorKeys.js
  // valueWithoutPlaceholder), dropped when it arrives (input) and again just
  // before evaluating: MathLive reports committed text a moment late, so an
  // Enter can be read before the input that would have repaired it.
  const repairPlaceholder = useCallback((mathField) => {
    if (!mathField) return;
    const repaired = valueWithoutPlaceholder(mathField.value, { placeholderShown: placeholderShownRef.current });
    if (repaired === null) return;
    mathField.value = repaired;
    mathField.executeCommand?.('moveToMathfieldEnd');
  }, []);

  useEffect(() => {
    setEstimate('');
    setEstimateUnlocked(!estimationRequired);
  }, [estimationRequired]);

  // Clicking from an answer field into the calculator and typing at once must
  // type into the calculator, not the answer (see mathFieldFocusHandoff.js).
  useEffect(() => {
    if (!isOpen || !estimateUnlocked) return undefined;
    return bindMathFieldFocusHandoff(mathFieldRef.current);
  }, [isOpen, estimateUnlocked]);

  useEffect(() => {
    const mathField = mathFieldRef.current;
    if (!mathField || !isOpen || !estimateUnlocked) return undefined;
    mathField.mathVirtualKeyboardPolicy = 'manual';
    // Pinch-zoomed onto the calculator, typing leaves the view where it is
    // (platform/layout/pinchZoomReveal.js).
    mathField.onScrollIntoView = revealMathFieldHost;
    mathField.setAttribute('inputmode', 'none');
    mathField.menuItems = [];
    // 5+-2 stays 5+-2 (platform/math/mathInlineShortcuts.js, CF1).
    dropTypingTraps(mathField);
    mathField.smartFence = true;
    mathField.smartSuperscript = true;
    if (mathField.value !== display) mathField.value = display;
    window.mathVirtualKeyboard?.hide?.();

    const handleInput = () => {
      // Pasted or committed text (no keydown) that landed after the
      // placeholder "0" or "Error" (calculatorKeys.js valueWithoutPlaceholder).
      repairPlaceholder(mathField);
      // MathLive can report an input while the field still holds only the
      // placeholder (committed text arrives as several inputs, the first
      // before any character lands): that is not the student's own 0 yet.
      if (mathField.value !== '0') placeholderShownRef.current = false;
      typedFractionRef.current = typedFractionValueStep(typedFractionRef.current, mathField.value);
      setDisplay(mathField.value || '0');
    };
    const leaveTypedFraction = (event) => {
      // 2^10 is 2¹⁰ here too, never 2¹·0 (typedExponentEntry.js, as in MathInput).
      const exponentStep = typedExponentKeyStep(typedExponentRef.current, event, {
        before: mathField.getValue?.(0, mathField.position, 'latex'),
        value: mathField.value,
        depth: mathField.getElementInfo?.(mathField.position)?.depth,
      });
      typedExponentRef.current = exponentStep.state;
      if (exponentStep.swallow || exponentStep.rejoin || exponentStep.insertInPower) {
        event.preventDefault();
        event.stopPropagation();
        typedFractionRef.current = null;
        if (exponentStep.rejoin) rejoinDigitExponent(mathField, event.key);
        else if (exponentStep.insertInPower) insertIntoPower(mathField, event.key);
        if (exponentStep.climbTo !== null) climbToDepth(mathField, exponentStep.climbTo);
        setDisplay(mathField.value || '0');
        return;
      }
      const step = typedFractionKeyStep(typedFractionRef.current, event, mathField.value);
      typedFractionRef.current = step.state;
      if (step.leaveFraction) mathField.executeCommand?.('moveAfterParent');
    };
    // Before MathLive inserts the key: a typed character replaces the
    // placeholder "0" or "Error" instead of following it.
    const replacePlaceholder = (event) => {
      if (deleteKeyClearsError(event, mathField.value)) {
        event.preventDefault();
        event.stopPropagation();
        mathField.value = '0';
        placeholderShownRef.current = true;
        setDisplay('0');
        return;
      }
      if (!typedKeyReplacesPlaceholder(event, { value: mathField.value, placeholderShown: placeholderShownRef.current })) return;
      mathField.value = '';
      placeholderShownRef.current = false;
    };
    const forgetTypedFraction = () => { typedFractionRef.current = null; typedExponentRef.current = null; };
    const handleKeyDown = (event) => {
      if (
        event.key !== 'Enter'
        || event.isComposing
        || event.altKey
        || event.ctrlKey
        || event.metaKey
        || event.shiftKey
      ) return;
      // Enter belongs to the calculator while this field has focus. Stop it
      // here so QuestionEngine cannot treat the same keypress as Submit/Next.
      event.preventDefault();
      event.stopPropagation();
      divisionPendingRef.current = false;
      try {
        repairPlaceholder(mathField);
        const expression = expressionFromMathField(mathField, mathField.value || display);
        const evaluated = evaluateCalculatorExpressionExact(expression, policy.mode);
        const result = evaluated.decimal;
        mathField.value = result;
        setDisplay(result);
        setExactResult(evaluated.fraction ? { decimal: result, fraction: evaluated.fraction } : null);
        announceResult({ decimal: result, fraction: evaluated.fraction });
      } catch (error) {
        mathField.value = 'Error';
        setDisplay('Error');
        setErrorText(calculatorErrorMessage(error));
        announceResult({ error: calculatorErrorMessage(error) });
      }
    };
    const preventContextMenu = (event) => event.preventDefault();
    mathField.addEventListener('input', handleInput);
    // Capture, so the cursor leaves the fraction before MathLive inserts the key.
    mathField.addEventListener('keydown', replacePlaceholder, { capture: true });
    mathField.addEventListener('keydown', leaveTypedFraction, { capture: true });
    mathField.addEventListener('keydown', handleKeyDown);
    mathField.addEventListener('pointerdown', forgetTypedFraction);
    mathField.addEventListener('contextmenu', preventContextMenu);
    return () => {
      mathField.removeEventListener('input', handleInput);
      mathField.removeEventListener('keydown', replacePlaceholder, { capture: true });
      mathField.removeEventListener('keydown', leaveTypedFraction, { capture: true });
      mathField.removeEventListener('keydown', handleKeyDown);
      mathField.removeEventListener('pointerdown', forgetTypedFraction);
      mathField.removeEventListener('contextmenu', preventContextMenu);
    };
  }, [isOpen, estimateUnlocked, policy.mode, announceResult, repairPlaceholder]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const active = document.activeElement;
    openerRef.current = active && active !== document.body && !panelRef.current?.contains(active) ? active : null;
  }, [isOpen]);

  useEffect(() => {
    const mathField = mathFieldRef.current;
    if (!mathField || !isOpen || !estimateUnlocked) return undefined;
    // Opening the calculator should mean the student can type immediately on a
    // Chromebook. Focus once when it opens/unlocks; do not refocus on every
    // keystroke because that would move an edited cursor back to the end.
    const frame = window.requestAnimationFrame(() => {
      try {
        mathField.focus({ preventScroll: true });
      } catch {
        mathField.focus();
      }
      mathField.executeCommand?.('moveToMathfieldEnd');
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, estimateUnlocked]);

  useEffect(() => {
    const mathField = mathFieldRef.current;
    if (mathField && mathField.value !== display) mathField.value = display;
  }, [display]);

  // Re-clamp once the panel has been measured. `settleCalculatorPosition`
  // hands back the SAME object when nothing moved: this effect depends on
  // `panelPosition`, so a fresh-but-equal object here re-ran it on the next
  // frame, forever — a dragged calculator re-rendered at 60 Hz for as long as
  // it stayed open.
  useEffect(() => {
    if (!isOpen || !panelPosition) return undefined;
    // The new student view's question frame keeps where the student left it (next/questionCalculatorPlace.js).
    if (globalThis.__NEW_STUDENT_VIEW__ && globalThis.mathmasterCalculatorPlace) globalThis.mathmasterCalculatorPlace.position = panelPosition;
    const frame = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      setPanelPosition((current) => (current ? settleCalculatorPosition(current, clampCalculatorPosition({
        x: current.x,
        y: current.y,
        panelWidth: rect.width,
        panelHeight: rect.height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        topInset: identityStackOffset(),
      })) : current));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, panelPosition]);

  useEffect(() => {
    const handleResize = () => {
      setPanelPosition((current) => {
        const panel = panelRef.current;
        if (!current || !panel) return current;
        const rect = panel.getBoundingClientRect();
        return settleCalculatorPosition(current, clampCalculatorPosition({
          x: current.x,
          y: current.y,
          panelWidth: rect.width,
          panelHeight: rect.height,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          topInset: identityStackOffset(),
        }));
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Close from inside the panel (Escape, ✕): focus goes back to the opener,
  // else the launcher — never to <body>.
  const closePanel = useCallback(() => {
    const target = [openerRef.current, toggleRef.current].find((element) => element?.isConnected && !panelRef.current?.contains(element));
    setOpen(false);
    target?.focus?.({ preventScroll: true });
  }, [setOpen]);

  // Escape closes the calculator while focus is in it (S7). Capture phase, so
  // the expression field never sees it and a Work View beneath stays open:
  // one Escape closes one layer.
  const handlePanelKeyDownCapture = (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    closePanel();
  };
  // Focus goes in a frame after opening, later on a slow device: until then
  // Escape lands on the button that opened the panel, and closes it as well.
  useEffect(() => {
    const opener = openerRef.current;
    if (!isOpen || !opener?.matches?.('button')) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      closePanel();
    };
    opener.addEventListener('keydown', closeOnEscape);
    return () => opener.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, closePanel]);

  const panelDimensions = () => {
    const rect = panelRef.current?.getBoundingClientRect();
    return {
      panelWidth: rect?.width ?? 0,
      panelHeight: rect?.height ?? 0,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      topInset: identityStackOffset(),
    };
  };

  // The drag handle's keyboard route: arrows move the panel, Enter/Space send
  // it to the next corner (calculatorPanelGeometry.js).
  const handleMoveKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = nudgeCalculatorPosition({ x: rect.left, y: rect.top }, event, panelDimensions());
    if (!next) return;
    event.preventDefault();
    setPanelPosition(next);
  };
  const moveToNextCorner = () => {
    const corner = nextCalculatorCorner(cornerRef.current);
    cornerRef.current = corner;
    setPanelPosition(calculatorCornerPosition(corner, panelDimensions()));
    setMoveAnnouncement(`Calculator moved to the ${corner.replace('-', ' ')} corner.`);
  };

  const toggleDrawer = () => {
    if (!isOpen) onCalculatorOpened?.();
    setOpen((current) => !current);
  };

  const handleEstimateSubmit = (event) => {
    event.preventDefault();
    const value = Number(estimate);
    if (!estimate.trim() || !Number.isFinite(value)) return;
    setEstimateUnlocked(true);
    onEstimationComplete?.(value);
  };

  // `placeholder`: only Clear writes the panel's own "0" (review N1); a 0
  // that "=" computed is a result, exactly as one Enter computed.
  const setCalculatorValue = useCallback((value, { placeholder = false } = {}) => {
    const next = String(value ?? '0');
    placeholderShownRef.current = placeholder;
    divisionPendingRef.current = false;
    typedFractionRef.current = null;
    setDisplay(next);
    if (mathFieldRef.current) mathFieldRef.current.value = next;
  }, []);

  const insertCalculatorCommand = useCallback((command) => {
    const mathField = mathFieldRef.current;
    if (!mathField || !command) return;
    mathField.focus();
    if (display === '0' || display === 'Error') {
      mathField.value = '';
      setDisplay('');
    }
    typedFractionRef.current = null;
    const step = nextDivisionKeypadStep({
      divisionPending: divisionPendingRef.current,
      command,
      latex: mathField.value,
    });
    divisionPendingRef.current = step.divisionPending;
    // 6 ÷ 3 + 1 is (6/3) + 1: an operator after a filled denominator starts
    // after the fraction, not inside it.
    if (step.leaveDenominator) mathField.executeCommand?.('moveToMathfieldEnd');
    mathField.insert(command, {
      insertionMode: 'replaceSelection',
      selectionMode: /#0|#\?/.test(command) ? 'placeholder' : 'after',
    });
    setDisplay(mathField.value || '0');
  }, [display]);


  const insertStackedDivision = useCallback(() => {
    const mathField = mathFieldRef.current;
    if (!mathField) return;
    mathField.focus();

    const hasNumerator = display !== '0' && display !== 'Error' && String(mathField.value || '').trim();
    if (!hasNumerator) {
      mathField.value = '';
      setDisplay('');
    } else {
      // Division in MathMaster is spatial: what the student has already written
      // becomes the numerator, and the cursor moves to the denominator.
      // MathLive's #0 placeholder consumes the current selection.
      try {
        mathField.executeCommand?.('selectAll');
      } catch {
        mathField.select?.();
      }
    }

    mathField.insert('\\frac{#0}{#?}', {
      insertionMode: 'replaceSelection',
      selectionMode: 'placeholder',
    });
    divisionPendingRef.current = true;
    setDisplay(mathField.value || '0');
  }, [display]);

  const handleCalculatorButton = useCallback((button) => {
    if (button.action === 'clear') {
      setCalculatorValue('0', { placeholder: true });
      return;
    }
    if (button.action === 'equals') {
      try {
        repairPlaceholder(mathFieldRef.current);
        const expression = expressionFromMathField(mathFieldRef.current, display);
        const evaluated = evaluateCalculatorExpressionExact(expression, policy.mode);
        setCalculatorValue(evaluated.decimal);
        setExactResult(evaluated.fraction ? { decimal: evaluated.decimal, fraction: evaluated.fraction } : null);
        announceResult({ decimal: evaluated.decimal, fraction: evaluated.fraction });
      } catch (error) {
        setCalculatorValue('Error');
        setErrorText(calculatorErrorMessage(error));
        announceResult({ error: calculatorErrorMessage(error) });
      }
      return;
    }
    if (button.action === 'fractionize') {
      insertStackedDivision();
      return;
    }
    insertCalculatorCommand(button.command);
  }, [announceResult, display, insertCalculatorCommand, insertStackedDivision, policy.mode, repairPlaceholder, setCalculatorValue]);

  const startDrag = (event) => {
    // The ↕ Move button is still the grip it always was for a pointer: the
    // capture below sends the press's click to the header, so only a keyboard
    // (or assistive-tech) activation reaches the button's onClick.
    if (event.target?.closest?.('button:not([data-calculator-move])')) return;
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      panelWidth: rect.width,
      panelHeight: rect.height,
    };
    setPanelPosition({ x: rect.left, y: rect.top });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };

  const moveDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setPanelPosition(clampCalculatorPosition({
      x: event.clientX - drag.offsetX,
      y: event.clientY - drag.offsetY,
      panelWidth: drag.panelWidth,
      panelHeight: drag.panelHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      topInset: identityStackOffset(),
    }));
    event.preventDefault();
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  // EVERY HOOK ABOVE, EVERY EARLY RETURN BELOW. The unavailable launcher used
  // to return before the useCallbacks above, so a panel that stayed mounted
  // while its policy flipped (a Path session moving to a calculator question)
  // rendered a different number of hooks and React threw.
  if (!policy?.available) {
    if (!showLauncher) return null;
    const unavailableReason = policy?.reason || 'No calculator is allowed for this skill.';
    return (
      <button
        className="mathmaster-calculator-toggle is-unavailable"
        type="button"
        aria-disabled="true"
        aria-label={`Calculator unavailable. ${unavailableReason}`}
        title={unavailableReason}
        style={{
          minHeight:44,
          padding:'9px 14px',
          borderRadius:999,
          border:'1px solid var(--mm-error-border-soft)',
          background:'var(--mm-error-bg)',
          color:'var(--mm-error-text)',
          fontWeight:800,
          cursor:'not-allowed',
          boxShadow:'none',
          ...launcherStyle,
        }}
      >
        <CalculatorIcon unavailable /> Calculator
      </button>
    );
  }

  const buttons = calculatorButtonsForPolicy(policy.mode);
  const panelStyle = panelPosition
    ? { left: panelPosition.x, top: panelPosition.y }
    : {
      // Work View publishes the exact space consumed by its action rail/row.
      // When those variables are absent, keep the ordinary question position.
      right: 'var(--mm-work-view-calculator-right, 8px)',
      bottom: 'var(--mm-work-view-calculator-bottom, 72px)',
    };

  return (
    <div className={`mathmaster-calculator-drawer ${isOpen ? 'is-open' : ''}`} style={{ position: showLauncher ? 'relative' : 'static', zIndex: isOpen ? 9000 : 'auto' }}>
      {showLauncher ? (
        <button
          ref={toggleRef}
          className="mathmaster-calculator-toggle"
          type="button"
          onClick={toggleDrawer}
          aria-expanded={isOpen}
          style={{
            minHeight:44,
            padding:'9px 14px',
            borderRadius:999,
            border:'1px solid var(--mm-tint-border)',
            background:'var(--mm-surface)',
            color:'var(--mm-primary-text)',
            fontWeight:800,
            cursor:'pointer',
            boxShadow:'none',
            ...launcherStyle,
          }}
        >
          <CalculatorIcon /> {policy.source === 'accommodation' ? 'Calculator (Support Plan)' : 'Calculator'}
        </button>
      ) : null}
      {isOpen && (
        <div
          ref={panelRef}
          className="mathmaster-calculator-panel"
          data-work-view-floating-tool="calculator"
          role="group"
          aria-label="Calculator"
          onKeyDownCapture={handlePanelKeyDownCapture}
          style={{
            position: 'fixed',
            width: 'min(320px, calc(100vw - 16px))',
            maxHeight: 'calc(100vh - 80px - var(--mm-student-identity-stack-offset, 0px))',
            overflowY: 'auto',
            background: 'var(--mm-surface)',
            borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            border: '1px solid var(--mm-border)',
            padding: '16px',
            boxSizing: 'border-box',
            zIndex: 9001,
            ...panelStyle,
          }}
        >
          <div
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{ display: 'flex', justifyContent: 'space-between', margin: '-6px -4px 12px', padding: '6px 4px', alignItems: 'center', cursor: 'grab', touchAction: 'none', userSelect: 'none' }}
            title="Drag calculator"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 'bold', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' }}>
              <button
                type="button"
                data-calculator-move=""
                aria-label="Move calculator"
                aria-describedby={moveHelpId}
                title="Move calculator: arrow keys, or Enter for the next corner"
                onClick={moveToNextCorner}
                onKeyDown={handleMoveKeyDown}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', minWidth: 44, minHeight: 44, color: 'inherit', fontSize: 'inherit' }}
              >↕</button>
              {getCalculatorDrawerLabel(policy.mode)} CALCULATOR
            </span>
            <span id={moveHelpId} hidden>Arrow keys move the calculator. Enter moves it to the next corner.</span>
            <span role="status" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{moveAnnouncement}</span>
            <button type="button" aria-label="Close calculator" onClick={closePanel} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', minWidth: 44, minHeight: 44 }}>✕</button>
          </div>
          {!estimateUnlocked ? (
            <form onSubmit={handleEstimateSubmit} style={{ textAlign: 'left', fontSize: 'calc(13 * var(--mm-px))' }}>
              <p style={{ margin: '0 0 8px', color: 'var(--mm-text-muted)' }}><strong>Calculator literacy:</strong> Estimate first, then unlock the calculator.</p>
              <input type="number" step="any" aria-label="Estimate" value={estimate} onChange={(event) => setEstimate(event.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '8px', boxSizing: 'border-box' }} />
              <button type="submit" style={{ width: '100%', padding: '8px', background: '#137333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Unlock Calculator</button>
            </form>
          ) : (
            <div>
              <math-field
                ref={mathFieldRef}
                data-calculator-expression="true"
                aria-label="Calculator expression"
                math-virtual-keyboard-policy="manual"
                inputmode="none"
                style={{ display: 'block', width: '100%', minHeight: '58px', boxSizing: 'border-box', background: 'var(--mm-surface-control)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--mm-border)', textAlign: 'right', fontSize: 'calc(24 * var(--mm-px))', marginBottom: '12px' }}
              />
              {exactResult && exactResult.decimal === display ? (
                // Shown; spoken by the result announcement below, with the decimal.
                <p data-calculator-exact="" style={{ margin: '-6px 0 10px', textAlign: 'right', color: 'var(--mm-text)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 700 }}>
                  Exact: {exactResult.fraction}
                </p>
              ) : null}
              {display === 'Error' && errorText ? (
                // Shown; spoken by the result announcement below.
                <p data-calculator-error="" style={{ margin: '-6px 0 10px', textAlign: 'right', color: 'var(--mm-error-text)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 700 }}>
                  {errorText}
                </p>
              ) : null}
              <span data-calculator-result-announcement="" role="status" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
                {resultAnnouncement.text ? `${resultAnnouncement.text}${resultAnnouncement.count % 2 ? '' : '\u00a0'}` : ''}
              </span>
              {graphingNote ? <p data-calculator-graphing-note="" style={{ margin: '-3px 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{graphingNote}</p> : null}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--mm-calculator-key-gap, 6px)' }}>
                {buttons.map((button) => (
                  <button
                    key={`${button.label}-${button.action || button.command}`}
                    type="button"
                    onClick={() => handleCalculatorButton(button)}
                    aria-label={button.ariaLabel}
                    style={{
                      padding: 'var(--mm-calculator-key-pad, 10px) 5px',
                      minHeight: 'var(--mm-calculator-key, 42px)',
                      fontSize: button.label.length > 3 ? 'calc(12 * var(--mm-px))' : 'calc(15 * var(--mm-px))',
                      fontWeight: 'bold',
                      borderRadius: '6px',
                      border: '1px solid var(--mm-border)',
                      background: button.action === 'equals' ? '#1a73e8' : button.action === 'clear' ? 'var(--mm-error-bg)' : 'var(--mm-surface)',
                      color: button.action === 'equals' ? '#fff' : button.action === 'clear' ? 'var(--mm-danger)' : 'var(--mm-text-strong)',
                      cursor: 'pointer',
                    }}
                  >
                    {button.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CalculatorPanel;
