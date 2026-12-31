/*
 * planeSpace: THE PICTURE'S GEOMETRY (src/tools/planeSpace/planeSpaceScene.js).
 *
 * The picture is decimals for drawing and decides nothing, but a wrong
 * picture would teach a wrong idea, so its geometry is pinned here without a
 * browser:
 *
 *   - a plane's patch lies on the plane and inside the box;
 *   - three planes are cut into at most twelve pieces, and the painting order
 *     never puts a piece in front of one that hides it;
 *   - the drawn meeting point and meeting lines are where exact arithmetic says;
 *   - nothing is cut off, whichever way the view is turned;
 *   - a dragged tilt lands on a whole-number direction the controls can reach.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  HOME_VIEW, REACH, backToFront, centroidOf, meetingLine, meetingPoint, planeInBox, planePieces,
  sceneScale, snapDirection, turnView, viewBasis, wholeDirections,
} from '../../src/tools/planeSpace/planeSpaceScene.js';
import { PLANE_SPACE_BOX, commonPointExact, describeMeeting, isBuildablePlane } from '../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';

const R = PLANE_SPACE_BOX;
const on = (plane, point) => Math.abs(plane[0] * point[0] + plane[1] * point[1] + plane[2] * point[2] - plane[3]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

let seed = 11;
const random = (limit) => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed % (2 * limit + 1)) - limit; };
const randomPlane = () => { for (;;) { const plane = [random(3), random(3), random(3), random(15)]; if (isBuildablePlane(plane)) return plane; } };

test('a plane\'s patch lies on the plane, inside the box, with 3 to 6 corners; a plane that misses the box has none', () => {
  for (let run = 0; run < 500; run += 1) {
    const plane = randomPlane();
    const polygon = planeInBox(plane);
    if (!polygon.length) continue;
    assert.ok(polygon.length >= 3 && polygon.length <= 6, `${plane}: ${polygon.length} corners`);
    for (const point of polygon) {
      assert.ok(on(plane, point) < 1e-9, `${plane}: a corner is off the plane`);
      assert.ok(point.every((value) => Math.abs(value) <= R + 1e-9), `${plane}: a corner is outside the box`);
    }
  }
  assert.deepEqual(planeInBox([0, 0, 1, 7]), []);
  assert.equal(planeInBox([0, 0, 1, 3]).length, 4);
  assert.equal(planeInBox([1, 1, 1, 0]).length, 6);
});

test('three planes are cut into at most twelve pieces, each on its own plane and on one side of the others', () => {
  for (let run = 0; run < 300; run += 1) {
    const planes = [randomPlane(), randomPlane(), randomPlane()];
    const pieces = planePieces(planes);
    assert.ok(pieces.length <= 12, `${JSON.stringify(planes)}: ${pieces.length} pieces`);
    for (const piece of pieces) {
      const own = planes[piece.owner];
      for (const point of piece.polygon) assert.ok(on(own, point) < 1e-6);
      planes.forEach((other, index) => {
        if (index === piece.owner) return;
        const sides = piece.polygon.map((point) => other[0] * point[0] + other[1] * point[1] + other[2] * point[2] - other[3]);
        assert.ok(!(Math.min(...sides) < -1e-6 && Math.max(...sides) > 1e-6), 'a piece crosses another plane');
      });
    }
  }
});

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** Is a point of a polygon's plane inside the (convex) polygon? */
const inside = (polygon, normal, point) => {
  const turns = polygon.map((corner, index) => dot(cross(minus(polygon[(index + 1) % polygon.length], corner), minus(point, corner)), normal));
  return turns.every((turn) => turn > 1e-7) || turns.every((turn) => turn < -1e-7);
};

test('painting order: wherever two pieces overlap on screen, the nearer one is painted later', () => {
  // Look along the line of sight through the middle of each piece. If that line also passes
  // through another piece, the two overlap on screen there, and the one nearer the viewer
  // must come later in the order.
  let overlaps = 0;
  for (let run = 0; run < 300; run += 1) {
    const planes = [randomPlane(), randomPlane(), randomPlane()];
    const { toViewer } = viewBasis(turnView(HOME_VIEW, random(12), random(4)));
    const pieces = planePieces(planes);
    const ordered = backToFront(pieces, planes, toViewer);
    assert.equal(ordered.length, pieces.length, 'no piece is lost or drawn twice');
    assert.equal(new Set(ordered).size, pieces.length);
    ordered.forEach((piece, index) => {
      ordered.forEach((other, otherIndex) => {
        if (other.owner === piece.owner) return;
        const plane = planes[other.owner];
        const along = dot(plane, toViewer);
        if (Math.abs(along) < 1e-6) return; // seen edge-on: it covers nothing
        const distance = (plane[3] - dot(plane, piece.centre)) / along; // > 0: `other` is nearer the viewer here
        if (Math.abs(distance) < 1e-6) return;
        const through = piece.centre.map((value, axis) => value + distance * toViewer[axis]);
        if (!inside(other.polygon, plane, through)) return;
        overlaps += 1;
        assert.equal(otherIndex > index, distance > 0, `${JSON.stringify(planes)}: pieces ${index} and ${otherIndex} are painted in the wrong order`);
      });
    });
  }
  assert.ok(overlaps > 500, `the sweep met real overlaps (${overlaps})`);
});

test('the drawn meeting point and meeting lines are where exact arithmetic puts them', () => {
  for (let run = 0; run < 400; run += 1) {
    const planes = [randomPlane(), randomPlane(), randomPlane()];
    const meeting = describeMeeting(planes);
    const drawn = meetingPoint(planes);
    assert.equal(drawn !== null, meeting.all === 'point', JSON.stringify(planes));
    if (drawn) {
      const exact = commonPointExact(planes).map((value) => value.numerator / value.denominator);
      drawn.forEach((value, index) => assert.ok(Math.abs(value - exact[index]) < 1e-7));
    }
    meeting.pairs.forEach((pair) => {
      const segment = meetingLine(planes[pair.first], planes[pair.second]);
      if (pair.relation !== 'line') { assert.equal(segment, null); return; }
      if (!segment) return; // the line misses the box
      for (const end of segment) {
        assert.ok(on(planes[pair.first], end) < 1e-6 && on(planes[pair.second], end) < 1e-6);
        assert.ok(end.every((value) => Math.abs(value) <= R + 1e-6));
      }
    });
  }
});

test('nothing is cut off: every corner of the box and every axis letter is inside the picture from every view', () => {
  for (const [width, height] of [[428, 428], [300, 300], [640, 420], [280, 360]]) {
    const scale = sceneScale(width, height);
    const points = [];
    for (const a of [-R, R]) for (const b of [-R, R]) for (const c of [-R, R]) points.push([a, b, c]);
    points.push([R + 2.1, 0, 0], [0, R + 2.1, 0], [0, 0, R + 2.1]);
    for (let azimuth = -24; azimuth <= 24; azimuth += 1) {
      for (let elevation = -12; elevation <= 12; elevation += 1) {
        const basis = viewBasis(turnView(HOME_VIEW, azimuth, elevation));
        for (const point of points) {
          const x = width / 2 + dot(point, basis.right) * scale;
          const y = height / 2 - dot(point, basis.up) * scale;
          assert.ok(x >= 0 && x <= width && y >= 0 && y <= height, `${width}x${height}: a point is drawn outside the picture`);
        }
      }
    }
  }
  assert.ok(REACH >= R * Math.sqrt(3));
});

test('the view cannot be turned end-on past straight up or straight down', () => {
  let view = { ...HOME_VIEW };
  for (let press = 0; press < 40; press += 1) view = turnView(view, 0, 1);
  assert.ok(view.elevation < Math.PI / 2);
  for (let press = 0; press < 80; press += 1) view = turnView(view, 0, -1);
  assert.ok(view.elevation > -Math.PI / 2);
});

test('a dragged tilt lands on a whole-number direction the controls can reach', () => {
  const directions = wholeDirections(3);
  assert.ok(directions.every((direction) => isBuildablePlane([...direction, 0])));
  assert.equal(new Set(directions.map(String)).size, directions.length);
  assert.deepEqual(snapDirection([0, 0, 5], 3), [0, 0, 1]);
  assert.deepEqual(snapDirection([0.71, 0.7, 0.02], 3), [1, 1, 0]);
  assert.deepEqual(snapDirection([-2, 1.02, 0.01], 3), [-2, 1, 0]);
  for (let run = 0; run < 200; run += 1) {
    const wanted = [random(50), random(50), random(50) || 1];
    const snapped = snapDirection(wanted, 3);
    assert.ok(isBuildablePlane([...snapped, 0]));
    assert.ok(dot(snapped, wanted) > 0, 'the snapped direction faces the way it was dragged');
  }
  assert.ok(centroidOf([[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]]).every((value, index) => value === [1, 1, 0][index]));
});
