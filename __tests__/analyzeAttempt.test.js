import { analyzeAttempt } from '../src/analysis/analyzeAttempt';
import { getTemplateStrokes } from '../src/data/letterTemplates';

describe('analyzeAttempt integration', () => {
  test('combines formation, spacing, pressure, and gentle feedback for a letter', () => {
    const strokes = getTemplateStrokes('L').map((pts) => ({
      pointerType: 'touch',
      points: pts.flatMap(([x, y], i, arr) => {
        if (i === arr.length - 1) return [{ x: x * 2 + 20, y: y * 2 + 10, t: i * 50, pressure: null }];
        const [nx, ny] = arr[i + 1];
        return Array.from({ length: 5 }, (_, s) => ({
          x: (x + ((nx - x) * s) / 5) * 2 + 20,
          y: (y + ((ny - y) * s) / 5) * 2 + 10,
          t: (i * 5 + s) * 20,
          pressure: null,
        }));
      }),
    }));

    const result = analyzeAttempt({
      target: 'L',
      mode: 'tracing',
      strokes,
      canvasSize: { width: 320, height: 260 },
    });

    expect(result.analysis.formation.status).toBe('good');
    expect(result.analysis.spacing.status).toBe('not_applicable');
    expect(result.analysis.pressure.supported).toBe(false);
    expect(result.feedback.wentWell.length).toBeGreaterThan(0);
    expect(typeof result.feedback.headline).toBe('string');
  });

  test('produces gentle non-harsh guidance when pressure is unsupported on a word', () => {
    const box = (minX) => ({
      pointerType: 'touch',
      points: [
        { x: minX, y: 20, t: 10, pressure: null },
        { x: minX + 40, y: 20, t: 20, pressure: null },
        { x: minX + 40, y: 70, t: 30, pressure: null },
        { x: minX, y: 70, t: 40, pressure: null },
      ],
    });

    const result = analyzeAttempt({
      target: 'cat',
      mode: 'independent',
      strokes: [box(20), box(64), box(108)],
      canvasSize: { width: 320, height: 220 },
    });

    expect(result.analysis.spacing.status).toBe('too_tight');
    expect(result.analysis.pressure.supported).toBe(false);
    expect(result.feedback.nextSteps.length).toBeGreaterThan(0);
  });
});
