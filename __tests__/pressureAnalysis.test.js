import { analyzeWritingPressure } from '../src/analysis/pressureAnalysis';

function strokeWithPressures(pressures) {
  return [
    {
      points: pressures.map((pressure, idx) => ({ x: idx * 10, y: 20, pressure })),
    },
  ];
}

describe('pressureAnalysis', () => {
  test('marks feature unsupported when no pressure data exists', () => {
    const res = analyzeWritingPressure({ strokes: strokeWithPressures([null, null, null, null]) });
    expect(res.supported).toBe(false);
    expect(res.status).toBe('unsupported');
    expect(res.score).toBeNull();
  });

  test('marks partial (< 3) readings unsupported without inventing a score', () => {
    const res = analyzeWritingPressure({ strokes: strokeWithPressures([0.4, 0.5]) });
    expect(res.supported).toBe(false);
    expect(res.status).toBe('unsupported');
    expect(res.score).toBeNull();
    expect(res.summary).toMatch(/not enough pressure readings/i);
  });

  test('detects comfortable, too_light, too_heavy, and inconsistent pressure', () => {
    expect(analyzeWritingPressure({ strokes: strokeWithPressures([0.5, 0.52, 0.49, 0.51]) }).status).toBe('comfortable');
    expect(analyzeWritingPressure({ strokes: strokeWithPressures([0.12, 0.15, 0.14, 0.18]) }).status).toBe('too_light');
    expect(analyzeWritingPressure({ strokes: strokeWithPressures([0.9, 0.92, 0.88, 0.95]) }).status).toBe('too_heavy');
    expect(analyzeWritingPressure({ strokes: strokeWithPressures([0.1, 0.9, 0.15, 0.85]) }).status).toBe('inconsistent');
  });
});
