import { buildGentleFeedback } from '../src/analysis/feedbackBuilder';

describe('feedbackBuilder', () => {
  test('limits nextSteps to at most 2 gentle tips and always includes encouragement', () => {
    const res = buildGentleFeedback({
      target: 'cat',
      mode: 'independent',
      formation: {
        status: 'needs_practice',
        issues: ['incomplete_strokes', 'stroke_direction', 'shape_mismatch'],
        strengths: [],
      },
      spacing: {
        status: 'too_tight',
        summary: 'Leave a tiny finger space between letters.',
      },
      pressure: {
        supported: true,
        status: 'too_heavy',
        guidance: 'Try a softer grip.',
      },
    });

    expect(res.nextSteps.length).toBeLessThanOrEqual(2);
    expect(res.wentWell.length).toBeGreaterThan(0);
    expect(res.headline).not.toMatch(/fail|wrong|bad|terrible/i);
  });

  test('celebrates strong formation when there are no next steps', () => {
    const res = buildGentleFeedback({
      target: 'A',
      mode: 'independent',
      formation: {
        status: 'good',
        issues: [],
        strengths: ['complete_shape', 'great_shape'],
      },
      spacing: { status: 'not_applicable' },
      pressure: { supported: false, status: 'unsupported' },
    });

    expect(res.tone).toBe('celebrate');
    expect(res.nextSteps).toHaveLength(0);
  });
});
