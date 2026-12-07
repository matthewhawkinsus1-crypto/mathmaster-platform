import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  applyMathKey, canonicalMathText, mathGlyph, parseMathText, snapCaret,
} from '../../../platform/assessment/graphingMathText.js';

/*
 * ONE LINE OF THE GRAPHING CALCULATOR, TYPED AND DRAWN AS MATH
 * (Desmos-like calculator, phase 2).
 *
 * What the student types is laid out as math while they type: a fraction is
 * stacked, a power is raised, a root has its bar. The cursor stays inside the
 * exponent or the bottom of the fraction until the right arrow moves it out,
 * as on the test-day calculator.
 *
 * A REAL TEXT BOX IS UNDERNEATH. The line is an <input type="text"> holding
 * the line's plain text ("y=(2)/(3)x+1"): it has the focus, the label a screen
 * reader says, the paste and the select-all. It is see-through; over it the
 * same text is drawn as math from graphingMathText.js's tree, with the cursor
 * where that module says a cursor may stand. Every key goes through
 * applyMathKey, so the keyboard and the on-screen keys (which call `press`)
 * cannot differ. Text that arrives whole (a paste, a phone's own keyboard,
 * dictation) is rewritten into the same form by canonicalMathText.
 *
 * It knows nothing of the graph: it reports its text (onChange) and the keys
 * that are the list's business (Enter, up and down, Backspace on an empty
 * line, undo and redo).
 */

const letter = (ch) => /[a-zA-Z]/.test(ch);

export default function MathLine({
  value = '',
  onChange,
  onFocus = null,
  onBlur = null,
  onEnter = null,
  onMoveRow = null,
  onDeleteEmpty = null,
  onUndo = null,
  onRedo = null,
  label,
  describedBy = undefined,
  invalid = false,
  placeholder = '',
  maxLength = 120,
  // A touch screen types with the calculator's own keys: its keyboard stays down.
  ownKeysOnly = false,
  handleRef = null,
  inputId = undefined,
  // Drawn only, never typed in: a table's rule at the head of its y column.
  readOnly = false,
}) {
  const inputRef = useRef(null);
  const viewRef = useRef(null);
  const [caret, setCaret] = useState(String(value).length);
  const [focused, setFocused] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const tree = useMemo(() => parseMathText(value), [value]);
  // A change from outside (undo, a split equation): the cursor goes to the end.
  const ownTextRef = useRef(value);
  useEffect(() => {
    if (ownTextRef.current === value) return;
    ownTextRef.current = value;
    setCaret(String(value).length);
  }, [value]);
  const shownCaret = snapCaret(tree, caret);

  const commit = useCallback((next) => {
    ownTextRef.current = next.text;
    setCaret(next.caret);
    setAllSelected(false);
    if (next.text !== value) onChange?.(next.text);
  }, [onChange, value]);

  const press = useCallback((key) => {
    if (key === 'Enter') {
      onEnter?.();
      return;
    }
    // With the whole line selected, a key replaces it.
    const whole = allSelected && value.length > 0;
    const replaces = whole && (key === 'Backspace' || key === 'Delete' || typeof key === 'object' || (typeof key === 'string' && key.length === 1));
    if (replaces && (key === 'Backspace' || key === 'Delete')) {
      commit({ text: '', caret: 0 });
      return;
    }
    if (key === 'Backspace' && !value && onDeleteEmpty) {
      onDeleteEmpty();
      return;
    }
    commit(applyMathKey(replaces ? '' : value, replaces ? 0 : shownCaret, key, { maxLength }));
  }, [allSelected, commit, maxLength, onDeleteEmpty, onEnter, shownCaret, value]);

  // Focus, with the real text box's cursor where the drawn one is.
  const focusAt = useCallback((at) => {
    const input = inputRef.current;
    if (!input) return;
    try { input.setSelectionRange(at, at); } catch { /* not focusable yet */ }
    try { input.focus({ preventScroll: true }); } catch { input.focus(); }
  }, []);

  useImperativeHandle(handleRef, () => ({
    press,
    focus: () => focusAt(shownCaret),
    element: () => inputRef.current,
  }), [press, focusAt, shownCaret]);

  // The real text box's cursor follows the drawn one, for a screen reader and
  // a paste. Not on focus itself: a box that arrives with all of its text
  // selected (Tab does that) keeps it selected, and the next key replaces it.
  const focusedRef = useRef(false);
  focusedRef.current = focused;
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || !focusedRef.current || allSelected) return;
    try { input.setSelectionRange(shownCaret, shownCaret); } catch { /* not focusable yet */ }
    // A long line scrolls to keep the cursor in sight.
    const mark = viewRef.current?.querySelector('[data-caret="true"]');
    const view = viewRef.current;
    if (mark && view && view.scrollWidth > view.clientWidth) {
      const offset = mark.offsetLeft;
      if (offset < view.scrollLeft + 8) view.scrollLeft = Math.max(0, offset - 24);
      else if (offset > view.scrollLeft + view.clientWidth - 8) view.scrollLeft = offset - view.clientWidth + 24;
    }
  }, [shownCaret, allSelected, value]);

  // What the real text box has selected as focus arrives: all of it, or a place.
  const readSelection = useCallback(() => {
    const input = inputRef.current;
    if (!input || document.activeElement !== input) return;
    const { selectionStart, selectionEnd } = input;
    if (selectionStart === 0 && selectionEnd === input.value.length && selectionEnd > 0) setAllSelected(true);
    else if (selectionStart !== null && selectionStart === selectionEnd) setCaret(selectionStart);
  }, []);

  const onKeyDown = (event) => {
    if (event.isComposing) return;
    const command = event.ctrlKey || event.metaKey;
    if (command && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        // The list's undo, not the text box's own (which would undo one letter).
        event.preventDefault();
        if (key === 'y' || event.shiftKey) onRedo?.(); else onUndo?.();
      } else if (key === 'a') setAllSelected(value.length > 0);
      return;
    }
    if (event.altKey) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (onMoveRow?.(event.key === 'ArrowUp' ? -1 : 1)) event.preventDefault();
      return;
    }
    const handled = ['Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Backspace', 'Delete'].includes(event.key) || event.key.length === 1;
    if (!handled) return;
    event.preventDefault();
    if (allSelected && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      setAllSelected(false);
      setCaret(event.key === 'ArrowLeft' || event.key === 'Home' ? 0 : value.length);
      return;
    }
    press(event.key);
  };

  // Text that arrives whole: a paste, a cut, a phone keyboard, dictation.
  const onInput = (event) => {
    const text = canonicalMathText(event.target.value).slice(0, maxLength);
    commit({ text, caret: text.length });
  };

  // A press on the drawn math puts the cursor at the nearest place it may stand.
  const placeCaret = (event) => {
    if (event.button > 0) return;
    event.preventDefault();
    const marks = [...(viewRef.current?.querySelectorAll('[data-stop]') || [])];
    let best = null;
    marks.forEach((mark) => {
      const box = mark.getBoundingClientRect();
      const dx = event.clientX - box.left;
      const dy = event.clientY < box.top ? box.top - event.clientY : event.clientY > box.bottom ? event.clientY - box.bottom : 0;
      const distance = Math.abs(dx) + 3 * dy;
      if (!best || distance < best.distance) best = { distance, stop: Number(mark.dataset.stop) };
    });
    setAllSelected(false);
    const at = best ? best.stop : value.length;
    setCaret(at);
    focusAt(at);
  };

  const stop = (at) => (
    <span key={`stop-${at}`} className="gc-stop" data-stop={at} data-caret={focused && !allSelected && at === shownCaret ? 'true' : undefined} />
  );
  const sequence = (nodes, a) => {
    if (!nodes.length) return <span className="gc-empty" key={`empty-${a}`}>{stop(a)}</span>;
    const out = [stop(a)];
    nodes.forEach((node) => {
      out.push(draw(node)); // eslint-disable-line no-use-before-define
      out.push(stop(node.j));
    });
    return out;
  };
  function draw(node) {
    const key = `${node.k}-${node.i}`;
    if (node.k === 'q') {
      return (
        <span className="gc-frac" key={key}>
          <span className="gc-frac-top">{sequence(node.num.body, node.num.a)}</span>
          <span className="gc-frac-bottom">{sequence(node.den.body, node.den.a)}</span>
        </span>
      );
    }
    if (node.k === 's') {
      return node.exp
        ? <span className="gc-sup" key={key}>{sequence(node.exp.body, node.exp.a)}</span>
        : <span className="gc-sign" key={key}>^</span>;
    }
    if (node.k === 'f' && node.name === 'sqrt') {
      return (
        <span className="gc-root" key={key}>
          <span className="gc-root-sign">√</span>
          <span className="gc-root-body">{sequence(node.arg.body, node.arg.a)}</span>
        </span>
      );
    }
    if (node.k === 'f' && node.name === 'abs') {
      return <span className="gc-bars" key={key}>{sequence(node.arg.body, node.arg.a)}</span>;
    }
    if (node.k === 'f') {
      return (
        <span className="gc-call" key={key}>
          <span className="gc-name">{node.name}</span>
          <span className="gc-paren">(</span>{sequence(node.arg.body, node.arg.a)}<span className="gc-paren">)</span>
        </span>
      );
    }
    if (node.k === 'g') {
      const close = node.open === '(' ? ')' : '}';
      return (
        <span className="gc-group" key={key}>
          <span className="gc-paren">{node.open}</span>{sequence(node.body, node.a)}{tree.balanced ? <span className="gc-paren">{close}</span> : null}
        </span>
      );
    }
    const { ch } = node;
    const kind = node.sub ? 'gc-sub' : letter(ch) ? 'gc-letter' : /[0-9.π]/.test(ch) ? 'gc-digit' : 'gc-sign';
    return <span className={kind} key={key}>{mathGlyph(ch)}</span>;
  }

  if (readOnly) return <span className="gc-math-view gc-math-static">{sequence(tree.nodes, tree.a)}</span>;

  return (
    <div
      className="gc-math"
      data-focused={focused ? 'true' : undefined}
      data-invalid={invalid ? 'true' : undefined}
      data-all-selected={allSelected ? 'true' : undefined}
      onPointerDown={placeCaret}
    >
      <input
        ref={inputRef}
        id={inputId}
        className="gc-math-input"
        type="text"
        inputMode={ownKeysOnly ? 'none' : 'text'}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={maxLength}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={invalid ? 'true' : undefined}
        value={value}
        onChange={onInput}
        onKeyDown={onKeyDown}
        onFocus={() => {
          setFocused(true);
          window.setTimeout(readSelection, 0);
          onFocus?.();
        }}
        onBlur={() => {
          setFocused(false);
          setAllSelected(false);
          onBlur?.();
        }}
      />
      <span ref={viewRef} className="gc-math-view" aria-hidden="true">
        {value ? sequence(tree.nodes, tree.a) : (
          <>
            {stop(0)}
            {!focused && placeholder ? <span className="gc-placeholder">{placeholder}</span> : null}
          </>
        )}
      </span>
    </div>
  );
}
