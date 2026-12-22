import React from 'react';
import IntervalNumberLine from './IntervalNumberLine.jsx';
import PlacePointLine from './PlacePointLine.jsx';

// The number line a question asks for. Loaded in place of IntervalNumberLine
// only while functions/shared/placePointSwitch.mjs is on (toolRegistry.js).
export default function NumberLineByMode(props) {
  return props.questionData?.mode === 'placePoint' ? <PlacePointLine {...props} /> : <IntervalNumberLine {...props} />;
}
