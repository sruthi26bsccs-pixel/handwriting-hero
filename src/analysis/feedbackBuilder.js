/**
 * Gentle Feedback Builder
 *
 * Combines letter formation, spacing, and writing pressure analyses into
 * calm, encouraging child-friendly feedback. Highlights what went well and
 * at most 1–2 gentle areas to improve — never harsh or alarming wording.
 */

const ISSUE_TIPS = {
  incomplete_strokes: 'Try finishing the whole shape slowly from start to end.',
  shape_mismatch: 'Trace the faint letter once to feel its curves and straight lines.',
  stroke_direction: 'Start at the green dot and follow the direction arrows.',
  start_position: 'Begin right on the numbered green dot to build smooth rhythm.',
  missing_strokes: 'Check the step numbers so every little line or dot is included.',
};

const STRENGTH_LABELS = {
  complete_shape: 'You finished the full letter shape!',
  great_shape: 'Your letter shape looks clear and neat.',
  good_direction: 'Great job following the stroke direction!',
  good_start: 'You started right near the green dot.',
  word_completed: 'Awesome job writing the whole word!',
};

export function buildGentleFeedback({
  target,
  mode,
  formation,
  spacing,
  pressure,
}) {
  const wentWell = [];
  const nextSteps = [];

  // Formation strengths & gentle tips
  if (formation?.strengths?.length) {
    for (const key of formation.strengths.slice(0, 2)) {
      if (STRENGTH_LABELS[key]) {
        wentWell.push(STRENGTH_LABELS[key]);
      }
    }
  }
  if (formation?.status === 'needs_practice' && formation?.issues?.length) {
    const firstIssue = formation.issues[0];
    if (ISSUE_TIPS[firstIssue]) {
      nextSteps.push(ISSUE_TIPS[firstIssue]);
    }
  }

  // Spacing strengths & gentle tips
  if (spacing?.status === 'balanced') {
    wentWell.push('Your spacing between letters is balanced and easy to read!');
  } else if (
    spacing?.status === 'too_tight' ||
    spacing?.status === 'too_wide' ||
    spacing?.status === 'inconsistent'
  ) {
    if (nextSteps.length < 2) {
      nextSteps.push(spacing.summary);
    }
  }

  // Pressure strengths & gentle tips (only when genuinely supported!)
  if (pressure?.supported) {
    if (pressure.status === 'comfortable') {
      wentWell.push('Your stylus pressure looks calm and steady.');
    } else if (nextSteps.length < 2) {
      nextSteps.push(pressure.guidance || pressure.summary);
    }
  }

  // Always celebrate effort so children feel encouraged
  if (wentWell.length === 0) {
    wentWell.push(`Thank you for giving “${target}” a calm try!`);
  }

  // Choose warm headline based on available results
  let headline = `Great effort on “${target}”!`;
  let tone = 'encouraging';

  const hasStrongFormation = formation?.status === 'good';
  const hasGoodSpacing = spacing?.status === 'balanced';

  if (hasStrongFormation && nextSteps.length === 0) {
    headline = mode === 'independent' ? `Super star “${target}”!` : `Lovely tracing of “${target}”!`;
    tone = 'celebrate';
  } else if (hasGoodSpacing && nextSteps.length === 0) {
    headline = `Neat word “${target}”!`;
    tone = 'celebrate';
  } else if (formation?.status === 'insufficient_data') {
    headline = 'Let’s give it another gentle try!';
    tone = 'gentle';
  }

  return {
    headline,
    tone,
    wentWell: wentWell.slice(0, 3),
    nextSteps: nextSteps.slice(0, 2),
    encouragement:
      nextSteps.length === 0
        ? 'Every calm try builds strong handwriting muscles!'
        : 'Pick one tiny tip above and try once more — you are improving every day!',
  };
}
