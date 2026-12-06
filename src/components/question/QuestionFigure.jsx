/*
 * A question's drawn figure (a triangle, a rectangle, angles on a line) on the
 * student's screen: questionFigure.js lays it out, figureSvg.js draws it, and
 * this places it in the question the way a static graph is placed
 * (GraphDisplay): a card that scales down to its column, enlargeable in
 * Work View, named for a screen reader by the author's accessibleDescription
 * and read by Read aloud. Loaded lazily by QuestionVisual, only for a question
 * that has a figure, so a student's first load carries none of it.
 */
import React, { useMemo } from 'react';
import EnlargeableFigure from '../common/EnlargeableFigure.jsx';
import { layoutQuestionFigure } from '../../platform/figures/questionFigure.js';
import { figureSvgBody } from '../../platform/figures/figureSvg.js';
import { PublishFigureReading } from '../../platform/language/figureReadings.js';

export default function QuestionFigure({ figure, enlargeable = true }) {
  const layout = useMemo(() => layoutQuestionFigure(figure), [figure]);
  if (!layout) return null;
  const Container = enlargeable ? EnlargeableFigure : 'div';
  const containerProps = enlargeable ? { label: 'Figure' } : {};
  return (
    <Container
      {...containerProps}
      style={{
        margin: '18px auto',
        width: `min(100%, ${layout.width + 26}px)`,
        boxSizing: 'border-box',
        background: 'var(--mm-surface)',
        border: '1px solid var(--mm-border)',
        borderRadius: '12px',
        padding: '12px',
        color: 'var(--mm-text-strong)',
      }}
    >
      <PublishFigureReading entry={{ kind: 'figure', label: 'Figure', text: layout.description }} />
      {/* A drawing on a board of its own (data-mm-drawing, last): under a
          contrast theme its board is Canvas and its lines and labels, all
          currentColor, CanvasText. */}
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label={layout.description}
        data-question-figure={layout.type}
        fontFamily="Arial, Helvetica, sans-serif"
        style={{ display: 'block', width: '100%', maxWidth: `${layout.width}px`, height: 'auto', margin: '0 auto', color: 'inherit' }}
        // Every authored string in it is escaped by figureSvgBody.
        dangerouslySetInnerHTML={{ __html: figureSvgBody(layout) }}
        data-mm-drawing=""
      ></svg>
    </Container>
  );
}
