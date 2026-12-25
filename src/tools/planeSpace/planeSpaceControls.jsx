import React from 'react';
import FocusSafeButton from '../../components/common/FocusSafeButton.jsx';
import {
  BUILD_LIMITS,
  PLANE_NAMES,
  PLANE_VARIABLES,
  TURN_LIMITS,
  axisNote,
  equationText,
  isBuildablePlane,
  moveText,
  tidyDivisor,
} from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';

/*
 * PLANE SPACE: THE BUTTONS BESIDE THE PICTURE.
 *
 * Every action of the tool is a real button here, so the keyboard, a switch
 * and a mouse all reach the same things. These components hold no answer and
 * decide nothing: they show numbers and report presses.
 */
const MINUS = '\u2212';
const shownNumber = (value) => String(value).replace('-', MINUS);

/** The three planes as buttons: the one pressed is the one the controls act on. */
export const PlaneChooser = ({ planes, selected, onSelect, label = 'Choose a plane' }) => (
  <div className="ps-planes" role="group" aria-label={label}>
    {planes.map((plane, index) => (
      <button key={PLANE_NAMES[index]} type="button" className="ps-plane" data-plane={index} data-plane-space-choose={PLANE_NAMES[index]} aria-pressed={index === selected} onClick={() => onSelect(index)}>
        <span className="ps-letter">Plane {PLANE_NAMES[index]}</span>
        <span className="ps-equation">{equationText(plane)}</span>
      </button>
    ))}
  </div>
);

const COLUMN_NAMES = ['x number', 'y number', 'z number', 'equals'];

/** One plane with one of its four numbers moved by `delta`, or null when the controls cannot reach that. */
export const nudgedPlane = (plane, column, delta) => {
  const next = plane.slice(0, 4);
  next[column] += delta;
  return isBuildablePlane(next) ? next : null;
};

/** Build it: tilt the chosen plane (its x, y and z numbers) and slide it (the number it equals). */
export const BuildControls = ({ plane, letter, disabled, onStep }) => (
  <fieldset disabled={disabled}>
    <legend>Change plane {letter}</legend>
    <div className="ps-steppers">
      {COLUMN_NAMES.map((name, column) => {
        const spoken = column === 3 ? `Plane ${letter}, the number it equals` : `Plane ${letter}, the number with ${PLANE_VARIABLES[column]}`;
        return (
          <div className="ps-stepper" key={name} data-plane-space-stepper={column === 3 ? 'd' : PLANE_VARIABLES[column]}>
            <span className="ps-name" aria-hidden="true">{name}</span>
            <FocusSafeButton data-step="down" aria-label={`${spoken}: 1 less. It is ${plane[column]}.`} enabled={Boolean(nudgedPlane(plane, column, -1))} onClick={() => onStep(column, -1)}>{MINUS}</FocusSafeButton>
            <output aria-hidden="true">{shownNumber(plane[column])}</output>
            <FocusSafeButton data-step="up" aria-label={`${spoken}: 1 more. It is ${plane[column]}.`} enabled={Boolean(nudgedPlane(plane, column, 1))} onClick={() => onStep(column, 1)}>+</FocusSafeButton>
          </div>
        );
      })}
    </div>
    <p className="ps-note" data-plane-space-axis-note="">{axisNote(plane) || `Numbers with x, y and z go from ${-BUILD_LIMITS.coefficient} to ${BUILD_LIMITS.coefficient}; "equals" from ${-BUILD_LIMITS.constant} to ${BUILD_LIMITS.constant}.`}</p>
  </fieldset>
);

/**
 * Turn the planes: add a multiple of another plane to the chosen one (it turns
 * about the line the two share), or multiply or divide the chosen one (it is
 * renamed and does not move).
 *
 *   rows      the system as it stands
 *   target    the chosen plane
 *   partner   the plane a multiple of which is added
 *   dial      the multiple (0 rests: nothing is added)
 *   preview   the chosen plane as the dial would leave it, or null
 */
export const TurnControls = ({ rows, target, partner, dial, preview, disabled, onPartner, onDial, onLockIn, onRename }) => {
  const letter = PLANE_NAMES[target];
  const tidy = tidyDivisor(rows[target]);
  const others = [0, 1, 2].filter((index) => index !== target);
  const dialMove = { type: 'add', target, source: partner, k: dial };
  return (
    <fieldset disabled={disabled} data-plane-space-moves-panel="">
      <legend>Change plane {letter}</legend>
      <div className="ps-row" role="group" aria-label={`Turn plane ${letter}: add a multiple of another plane`} data-plane-space-add="">
        <span className="ps-label" aria-hidden="true">Add</span>
        {others.map((index) => (
          <button key={PLANE_NAMES[index]} type="button" data-plane-space-partner={PLANE_NAMES[index]} aria-pressed={index === partner} aria-label={`Add plane ${PLANE_NAMES[index]}`} onClick={() => onPartner(index)}>{PLANE_NAMES[index]}</button>
        ))}
        <span className="ps-label" aria-hidden="true">times</span>
        <FocusSafeButton data-plane-space-dial="down" aria-label={`Multiple of plane ${PLANE_NAMES[partner]}: 1 less. It is ${dial}.`} enabled={dial > -TURN_LIMITS.multiplier} onClick={() => onDial(dial - 1)}>{MINUS}</FocusSafeButton>
        <output data-plane-space-dial-value="" aria-hidden="true">{shownNumber(dial)}</output>
        <FocusSafeButton data-plane-space-dial="up" aria-label={`Multiple of plane ${PLANE_NAMES[partner]}: 1 more. It is ${dial}.`} enabled={dial < TURN_LIMITS.multiplier} onClick={() => onDial(dial + 1)}>+</FocusSafeButton>
        <FocusSafeButton className="ps-do" data-plane-space-lock="" enabled={dial !== 0 && Boolean(preview)} onClick={onLockIn}>Do this move</FocusSafeButton>
      </div>
      <p className="ps-note" data-plane-space-preview="" aria-live="polite">
        {dial === 0
          ? `Plane ${letter} turns about the line it shares with plane ${PLANE_NAMES[partner]}. Choose how many times to add.`
          : preview
            ? `${moveText(dialMove)} would make plane ${letter}: ${equationText(preview)}`
            : `${moveText(dialMove)} cannot be done.`}
      </p>
      <div className="ps-row" role="group" aria-label={`Rename plane ${letter}: multiply or divide its equation. The plane does not move.`} data-plane-space-rename="">
        <span className="ps-label" aria-hidden="true">Rename</span>
        <button type="button" data-plane-space-scale="-1" aria-label={`Multiply plane ${letter} by negative 1`} onClick={() => onRename({ type: 'scale', target, k: -1 })}>× ({MINUS}1)</button>
        <button type="button" data-plane-space-scale="2" aria-label={`Multiply plane ${letter} by 2`} onClick={() => onRename({ type: 'scale', target, k: 2 })}>× 2</button>
        <button type="button" data-plane-space-scale="3" aria-label={`Multiply plane ${letter} by 3`} onClick={() => onRename({ type: 'scale', target, k: 3 })}>× 3</button>
        <FocusSafeButton data-plane-space-divide="" aria-label={Math.abs(tidy) === 1 ? `Plane ${letter} has no common factor to divide by` : `Divide plane ${letter} by ${tidy}`} enabled={Math.abs(tidy) !== 1} onClick={() => onRename({ type: 'divide', target, k: tidy })}>
          {Math.abs(tidy) === 1 ? '÷' : `÷ ${tidy < 0 ? `(${shownNumber(tidy)})` : tidy}`}
        </FocusSafeButton>
        <span className="ps-label" aria-hidden="true">(the plane stays put)</span>
      </div>
    </fieldset>
  );
};

/** The moves so far, in order. */
export const MoveLog = ({ moves }) => (
  <p className="ps-log" data-plane-space-log="" role="group" tabIndex={moves.length > 6 ? 0 : undefined} aria-label={`Your moves: ${moves.length} of ${TURN_LIMITS.moves}`}>
    <strong>Moves ({moves.length} of {TURN_LIMITS.moves}): </strong>
    {moves.length ? moves.map((move, index) => <span key={`${index}-${moveText(move)}`} data-plane-space-move={index + 1}>{index + 1}. {moveText(move)}{index < moves.length - 1 ? '; ' : ''}</span>) : 'none yet.'}
  </p>
);
