import React, { useRef } from 'react';
import { formatNumber } from '../../../platform/assessment/graphingCalculatorModel.js';
import MathLine from './MathLine.jsx';

/*
 * A TABLE IN THE GRAPHING CALCULATOR'S LIST (Desmos-like calculator, phase 3).
 *
 * Two columns, x and y, as on the test-day calculator. The student types the x
 * values; the y values are typed too (and each row with both is a point on the
 * graph), or, in a table made from a line, worked out from that line's rule
 * and shown, not typed. There is always one empty row at the end to type the
 * next value into, and Enter goes down to it.
 *
 * A real <table> of labelled text boxes: every cell says its column and row,
 * a cell that is not a number says so, and a worked-out value is text a
 * screen reader reads. The numbers come from the model (readTable): this file
 * computes nothing.
 */
export default function TableRow({ row, number, readout, onCell, onFocus, onBlur, baseId }) {
  const tableRef = useRef(null);
  const name = `Table ${number}`;
  const focusCell = (column, index) => window.requestAnimationFrame?.(() => tableRef.current?.querySelector(`[data-cell="${column}-${index}"]`)?.focus());
  const cellKeys = (column, index) => (event) => {
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusCell(column, Math.min(index + 1, row.x.length - 1));
    } else if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault();
      focusCell(column, index - 1);
    }
  };
  const input = (column, index) => {
    const value = row[column][index] || '';
    const read = readout?.rows?.[index]?.[column];
    const bad = value.trim() !== '' && (read === null || read === undefined);
    return (
      <input
        className="gc-cell"
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={24}
        data-cell={`${column}-${index}`}
        aria-label={`${name}, ${column}, row ${index + 1}`}
        aria-invalid={bad ? 'true' : undefined}
        title={bad ? 'Type a number' : undefined}
        value={value}
        onChange={(event) => onCell(column, index, event.target.value)}
        onKeyDown={cellKeys(column, index)}
        onFocus={onFocus}
        onBlur={onBlur}
      />
    );
  };
  return (
    <div className="gc-datatable-wrap" data-graphing-data-table={number}>
      <table ref={tableRef} className="gc-datatable" aria-label={name} aria-describedby={readout?.formulaError ? `${baseId}-rule` : undefined}>
        <thead>
          <tr>
            <th scope="col"><span className="gc-letter">x</span><span className="gc-sub">{number}</span></th>
            <th scope="col">
              {row.formula
                ? <MathLine readOnly value={row.formula} />
                : <><span className="gc-letter">y</span><span className="gc-sub">{number}</span></>}
            </th>
          </tr>
        </thead>
        <tbody>
          {row.x.map((unused, index) => (
            // A table's rows are their places: a row has no identity but its position.
            <tr key={index}>{/* eslint-disable-line react/no-array-index-key */}
              <td>{input('x', index)}</td>
              <td>
                {row.formula
                  ? <output className="gc-cell-value" data-cell-value={index}>{readout?.rows?.[index]?.x === null || readout?.rows?.[index]?.x === undefined ? '' : formatNumber(readout.rows[index].y)}</output>
                  : input('y', index)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {readout?.formulaError && <p id={`${baseId}-rule`} className="gc-rownote" data-kind="error" style={{ margin: 0 }}>{readout.formulaError}</p>}
    </div>
  );
}
