import { generatePersonalisedWorksheets } from '../src/analysis/worksheetGenerator';

describe('worksheetGenerator', () => {
  test('creates starter worksheets when child has no history yet', () => {
    const sheets = generatePersonalisedWorksheets([]);
    expect(sheets.length).toBeGreaterThanOrEqual(2);
    expect(sheets.some((s) => s.id === 'ws_starter_letters')).toBe(true);
    expect(sheets.some((s) => s.id === 'ws_pressure_focus')).toBe(false);
  });

  test('matches direction, formation, and spacing needs without faking pressure worksheets', () => {
    const sheets = generatePersonalisedWorksheets([
      {
        target: 'B',
        analysis: {
          formation: { status: 'needs_practice', issues: ['stroke_direction'] },
          spacing: { status: 'not_applicable' },
          pressure: { supported: false, status: 'unsupported' },
        },
      },
      {
        target: 'cat',
        analysis: {
          formation: { status: 'not_available', issues: [] },
          spacing: { status: 'too_tight' },
          pressure: { supported: false, status: 'unsupported' },
        },
      },
    ]);

    expect(sheets.some((s) => s.id === 'ws_direction_focus')).toBe(true);
    expect(sheets.some((s) => s.id === 'ws_formation_focus')).toBe(true);
    expect(sheets.some((s) => s.id === 'ws_spacing_focus')).toBe(true);
    expect(sheets.some((s) => s.id === 'ws_pressure_focus')).toBe(false);
  });

  test('adds pressure worksheet only when real pressure data is supported and needs adjustment', () => {
    const sheets = generatePersonalisedWorksheets([
      {
        target: 'o',
        analysis: {
          formation: { status: 'good', issues: [] },
          spacing: { status: 'not_applicable' },
          pressure: { supported: true, status: 'too_heavy' },
        },
      },
    ]);

    expect(sheets.some((s) => s.id === 'ws_pressure_focus')).toBe(true);
  });

  test('sets letterCase to null for digit targets instead of uppercase', () => {
    const sheets = generatePersonalisedWorksheets([
      {
        target: '5',
        analysis: {
          formation: { status: 'needs_practice', issues: ['stroke_direction'] },
          spacing: { status: 'not_applicable' },
          pressure: { supported: false, status: 'unsupported' },
        },
      },
    ]);
    const dirSheet = sheets.find((s) => s.id === 'ws_direction_focus');
    expect(dirSheet.items[0].category).toBe('numbers');
    expect(dirSheet.items[0].letterCase).toBeNull();
  });
});
