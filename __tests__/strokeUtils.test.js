import {
  buildAttemptCapture,
  detectPressureFromEvent,
  getStrokeBounds,
  pointsToSvgPath,
  scaleStrokes,
} from '../src/utils/strokeUtils';

describe('strokeUtils', () => {
  test('detectPressureFromEvent returns null when hardware does not report pressure', () => {
    expect(detectPressureFromEvent({})).toBeNull();
    expect(detectPressureFromEvent({ force: 0 })).toBeNull();
    expect(detectPressureFromEvent({ pointerType: 'mouse', pressure: 0.5 })).toBeNull();
  });

  test('detectPressureFromEvent captures real pen / force readings', () => {
    expect(detectPressureFromEvent({ pointerType: 'pen', pressure: 0.42 })).toBe(0.42);
    expect(detectPressureFromEvent({ force: 0.6, maximumPossibleForce: 1 })).toBe(0.6);
  });

  test('builds valid SVG paths and bounding boxes', () => {
    const pts = [
      { x: 10, y: 20, t: 1 },
      { x: 30, y: 40, t: 2 },
      { x: 50, y: 60, t: 3 },
    ];
    expect(pointsToSvgPath(pts).startsWith('M 10.0 20.0')).toBe(true);
    expect(getStrokeBounds(pts)).toEqual({
      minX: 10,
      minY: 20,
      maxX: 50,
      maxY: 60,
      width: 40,
      height: 40,
    });
  });

  test('buildAttemptCapture marks pressure unsupported when no readings exist', () => {
    const attempt = buildAttemptCapture({
      childId: 'child_1',
      target: 'A',
      category: 'letters',
      difficulty: 'starter',
      mode: 'tracing',
      guidesShown: true,
      canvasSize: { width: 320, height: 240 },
      strokes: [
        {
          pointerType: 'touch',
          points: [
            { x: 10, y: 10, t: 100, pressure: null },
            { x: 20, y: 40, t: 200, pressure: null },
          ],
        },
      ],
    });
    expect(attempt.deviceInput.pressureSupported).toBe(false);
    expect(attempt.deviceInput.pressureSummary.avg).toBeNull();
  });

  test('scaleStrokes proportionally rescales coordinates on canvas resize', () => {
    const strokes = [
      {
        pointerType: 'touch',
        points: [
          { x: 100, y: 50, t: 10, pressure: null },
          { x: 200, y: 150, t: 20, pressure: 0.5 },
        ],
      },
    ];
    const scaled = scaleStrokes(strokes, { width: 400, height: 200 }, { width: 200, height: 300 });
    expect(scaled[0].points[0]).toEqual({ x: 50, y: 75, t: 10, pressure: null });
    expect(scaled[0].points[1]).toEqual({ x: 100, y: 225, t: 20, pressure: 0.5 });
  });
});
