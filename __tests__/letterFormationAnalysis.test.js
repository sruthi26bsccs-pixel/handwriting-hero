import { analyzeLetterFormation } from '../src/analysis/letterFormationAnalysis';
import { getTemplateStrokes } from '../src/data/letterTemplates';

function makeStrokesFromTemplate(letter, { reverse = false, scale = 2.5, offsetX = 40, offsetY = 20 } = {}) {
  const tpl = getTemplateStrokes(letter);
  return tpl.map((pts) => {
    const mapped = pts.map(([x, y], idx) => ({
      x: x * scale + offsetX,
      y: y * scale + offsetY,
      t: idx * 50,
      pressure: null,
    }));
    // Ensure enough points per segment for length & resampling
    const dense = [];
    for (let i = 0; i < mapped.length - 1; i += 1) {
      const a = mapped[i];
      const b = mapped[i + 1];
      for (let s = 0; s < 5; s += 1) {
        dense.push({
          x: a.x + (b.x - a.x) * (s / 5),
          y: a.y + (b.y - a.y) * (s / 5),
          t: (i * 5 + s) * 20,
          pressure: null,
        });
      }
    }
    dense.push(mapped[mapped.length - 1]);
    return { pointerType: 'touch', points: reverse ? dense.reverse() : dense };
  });
}

describe('letterFormationAnalysis', () => {
  test('returns insufficient_data for empty or tiny scribbles', () => {
    expect(analyzeLetterFormation({ target: 'A', strokes: [] }).status).toBe('insufficient_data');
    expect(
      analyzeLetterFormation({
        target: 'A',
        strokes: [{ points: [{ x: 10, y: 10 }, { x: 12, y: 12 }] }],
      }).status
    ).toBe('insufficient_data');
  });

  test('scores matching template strokes as good', () => {
    const result = analyzeLetterFormation({
      target: 'L',
      strokes: makeStrokesFromTemplate('L'),
    });
    expect(result.status).toBe('good');
    expect(result.score).toBeGreaterThanOrEqual(80);
  });

  test('detects reversed stroke direction', () => {
    const result = analyzeLetterFormation({
      target: 'L',
      strokes: makeStrokesFromTemplate('L', { reverse: true }),
    });
    expect(result.issues).toContain('stroke_direction');
  });

  test('flags incomplete single-stroke attempt on multi-stroke letter', () => {
    const onlyFirst = makeStrokesFromTemplate('H').slice(0, 1);
    const result = analyzeLetterFormation({
      target: 'H',
      strokes: onlyFirst,
    });
    expect(result.status).toBe('needs_practice');
    expect(result.issues).toContain('incomplete_strokes');
  });

  test('returns not_available for multi-letter words instead of faking a score', () => {
    const result = analyzeLetterFormation({
      target: 'cat',
      strokes: [
        {
          points: Array.from({ length: 12 }, (_, i) => ({ x: 10 + i * 15, y: 40 + (i % 2) * 30 })),
        },
      ],
    });
    expect(result.status).toBe('not_available');
    expect(result.score).toBeNull();
  });
});
