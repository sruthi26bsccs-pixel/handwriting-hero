import { analyzeSpacing } from '../src/analysis/spacingAnalysis';

function makeBoxStroke(minX, width = 40, height = 50) {
  return {
    points: [
      { x: minX, y: 20 },
      { x: minX + width, y: 20 },
      { x: minX + width, y: 20 + height },
      { x: minX, y: 20 + height },
    ],
  };
}

describe('spacingAnalysis', () => {
  test('returns not_applicable for single letters', () => {
    const res = analyzeSpacing({ target: 'A', strokes: [makeBoxStroke(20)], canvasSize: { width: 320 } });
    expect(res.status).toBe('not_applicable');
    expect(res.score).toBeNull();
  });

  test('refuses to score when fewer than 2 letter clusters are detected', () => {
    const res = analyzeSpacing({
      target: 'cat',
      strokes: [makeBoxStroke(20, 120)],
      canvasSize: { width: 320 },
    });
    expect(res.status).toBe('insufficient_data');
    expect(res.score).toBeNull();
  });

  test('detects balanced spacing between letters', () => {
    const res = analyzeSpacing({
      target: 'cat',
      strokes: [makeBoxStroke(20, 40), makeBoxStroke(76, 40), makeBoxStroke(132, 40)],
      canvasSize: { width: 320 },
    });
    expect(res.status).toBe('balanced');
    expect(res.score).toBeGreaterThanOrEqual(75);
  });

  test('detects too_tight and too_wide spacing', () => {
    const tight = analyzeSpacing({
      target: 'cat',
      strokes: [makeBoxStroke(20, 40), makeBoxStroke(64, 40), makeBoxStroke(108, 40)],
      canvasSize: { width: 320 },
    });
    expect(tight.status).toBe('too_tight');

    const wide = analyzeSpacing({
      target: 'cat',
      strokes: [makeBoxStroke(10, 40), makeBoxStroke(110, 40), makeBoxStroke(210, 40)],
      canvasSize: { width: 320 },
    });
    expect(wide.status).toBe('too_wide');
  });

  test('detects inconsistent spacing between letters', () => {
    const res = analyzeSpacing({
      target: 'cat',
      strokes: [makeBoxStroke(10, 40), makeBoxStroke(54, 40), makeBoxStroke(144, 40)],
      canvasSize: { width: 320 },
    });
    expect(res.status).toBe('inconsistent');
  });

  test('detects word spaces in multi-word phrases', () => {
    const res = analyzeSpacing({
      target: 'my cat',
      strokes: [
        makeBoxStroke(10, 30),
        makeBoxStroke(50, 30),
        makeBoxStroke(140, 30),
        makeBoxStroke(180, 30),
        makeBoxStroke(220, 30),
      ],
      canvasSize: { width: 320 },
    });
    expect(res.status).toBe('balanced');
    expect(res.wordGaps.length).toBe(1);
    expect(res.wordGaps[0].label).toBe('word_space');
  });
});
