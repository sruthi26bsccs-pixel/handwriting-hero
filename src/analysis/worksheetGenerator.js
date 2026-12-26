/**
 * Personalised Worksheet Generator
 *
 * Inspects a child's own saved practice attempts and creates friendly,
 * targeted worksheets matched to their latest assessed needs:
 *  - Guided letter-formation tracing for letters needing extra practice
 *  - Direction-arrow sheets when stroke direction was reversed
 *  - Spacing practice words when letter spacing was tight, wide, or uneven
 *  - Pressure-awareness sheets ONLY when real pressure data was supported
 *  - Calm starter sheets when the child has no attempts yet
 */

const FORMATION_STARTER_TARGETS = ['A', 'c', 'e', 'o'];
const SPACING_WORDS = ['cat', 'sun', 'star', 'book'];

export function generatePersonalisedWorksheets(attempts = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts : [];
  const worksheets = [];

  if (safeAttempts.length === 0) {
    worksheets.push({
      id: 'ws_starter_letters',
      title: 'Welcome Tracing Warm-Up',
      focus: 'Letter Formation',
      reason: 'A friendly first set to get comfortable with start dots and arrows.',
      icon: 'sparkles-outline',
      color: '#3B82F6',
      softColor: '#DBEAFE',
      difficulty: 'starter',
      showGhostLetter: true,
      showGuideArrows: true,
      items: FORMATION_STARTER_TARGETS.map((target) => ({
        target,
        category: 'letters',
        letterCase: target === target.toUpperCase() ? 'uppercase' : 'lowercase',
      })),
    });

    worksheets.push({
      id: 'ws_starter_words',
      title: 'First Short Words',
      focus: 'Spacing & Rhythm',
      reason: 'Practise easy words with calm finger spaces between letters.',
      icon: 'book-outline',
      color: '#14B8A6',
      softColor: '#CCFBF1',
      difficulty: 'starter',
      showGhostLetter: true,
      showGuideArrows: true,
      items: ['at', 'go', 'cat'].map((target) => ({
        target,
        category: 'words',
        letterCase: 'lowercase',
      })),
    });

    return worksheets;
  }

  // Group latest attempt per target character/word
  const latestByTarget = new Map();
  for (const attempt of safeAttempts) {
    if (!attempt?.target) continue;
    if (!latestByTarget.has(attempt.target)) {
      latestByTarget.set(attempt.target, attempt);
    }
  }

  const formationNeeds = [];
  const directionNeeds = [];
  const spacingNeeds = [];
  let pressureSupportedEver = false;
  let pressureIssue = null;

  for (const attempt of latestByTarget.values()) {
    const formation = attempt.analysis?.formation;
    const spacing = attempt.analysis?.spacing;
    const pressure = attempt.analysis?.pressure;

    if (formation?.status === 'needs_practice') {
      formationNeeds.push(attempt.target);
      if (formation.issues?.includes('stroke_direction')) {
        directionNeeds.push(attempt.target);
      }
    }

    if (
      spacing?.status === 'too_tight' ||
      spacing?.status === 'too_wide' ||
      spacing?.status === 'inconsistent'
    ) {
      spacingNeeds.push({ target: attempt.target, status: spacing.status });
    }

    if (pressure?.supported) {
      pressureSupportedEver = true;
      if (
        !pressureIssue &&
        (pressure.status === 'too_light' ||
          pressure.status === 'too_heavy' ||
          pressure.status === 'inconsistent')
      ) {
        pressureIssue = pressure.status;
      }
    }
  }

  // 1. Targeted Direction-Arrow Sheet
  if (directionNeeds.length > 0) {
    const uniqueDir = Array.from(new Set(directionNeeds)).slice(0, 4);
    worksheets.push({
      id: 'ws_direction_focus',
      title: 'Follow-the-Arrows Practice',
      focus: 'Stroke Direction',
      reason: `Matched to ${uniqueDir.join(', ')} where start dots and direction arrows can help build smooth flow.`,
      icon: 'navigate-circle-outline',
      color: '#2563EB',
      softColor: '#DBEAFE',
      difficulty: 'starter',
      showGhostLetter: true,
      showGuideArrows: true,
      items: uniqueDir.map((target) => {
        const isDigit = /^\d$/.test(target);
        return {
          target,
          category: isDigit ? 'numbers' : 'letters',
          letterCase: isDigit ? null : target === target.toUpperCase() ? 'uppercase' : 'lowercase',
        };
      }),
    });
  }

  // 2. Targeted Formation Tracing Sheet
  const remainingFormation = Array.from(new Set(formationNeeds)).slice(0, 4);
  if (remainingFormation.length > 0) {
    worksheets.push({
      id: 'ws_formation_focus',
      title: 'Gentle Shape Builder',
      focus: 'Letter Formation',
      reason: `Focused tracing for ${remainingFormation.join(', ')} based on your most recent tries.`,
      icon: 'pencil-outline',
      color: '#8B5CF6',
      softColor: '#EDE9FE',
      difficulty: 'growing',
      showGhostLetter: true,
      showGuideArrows: true,
      items: remainingFormation.map((target) => {
        const isDigit = /^\d$/.test(target);
        return {
          target,
          category: isDigit ? 'numbers' : 'letters',
          letterCase: isDigit ? null : target === target.toUpperCase() ? 'uppercase' : 'lowercase',
        };
      }),
    });
  }

  // 3. Targeted Spacing Sheet
  if (spacingNeeds.length > 0) {
    const labelMap = {
      too_tight: 'giving a little extra space',
      too_wide: 'keeping letters gently together',
      inconsistent: 'keeping even finger spaces',
    };
    const firstIssue = spacingNeeds[0].status;
    const words = Array.from(
      new Set([...spacingNeeds.map((s) => s.target), ...SPACING_WORDS])
    ).slice(0, 4);

    worksheets.push({
      id: 'ws_spacing_focus',
      title: 'Even Finger-Space Words',
      focus: 'Letter Spacing',
      reason: `Great practice for ${labelMap[firstIssue] || 'even spacing'} between letters.`,
      icon: 'resize-outline',
      color: '#14B8A6',
      softColor: '#CCFBF1',
      difficulty: 'growing',
      showGhostLetter: true,
      showGuideArrows: true,
      items: words.map((target) => ({
        target,
        category: 'words',
        letterCase: 'lowercase',
      })),
    });
  }

  // 4. Pressure-Awareness Sheet — ONLY included if device natively reported pressure!
  if (pressureSupportedEver && pressureIssue) {
    const label =
      pressureIssue === 'too_light'
        ? 'a slightly clearer press'
        : pressureIssue === 'too_heavy'
        ? 'a softer, relaxed grip'
        : 'steady, even pressure';
    worksheets.push({
      id: 'ws_pressure_focus',
      title: 'Calm Stylus Pressure Sheet',
      focus: 'Writing Pressure',
      reason: `Your stylus supports pressure sensing. Practise these smooth curves for ${label}.`,
      icon: 'hand-left-outline',
      color: '#D97706',
      softColor: '#FEF3C7',
      difficulty: 'starter',
      showGhostLetter: true,
      showGuideArrows: false,
      items: ['S', 'o', 'c', 'sun'].map((target) => ({
        target,
        category: target.length > 1 ? 'words' : 'letters',
        letterCase: target.length === 1 && target === target.toUpperCase() ? 'uppercase' : 'lowercase',
      })),
    });
  }

  // 5. Always offer an Independence / Confidence Boost worksheet
  const masteredTargets = [];
  for (const attempt of latestByTarget.values()) {
    if (attempt.analysis?.formation?.status === 'good' && attempt.target.length === 1) {
      masteredTargets.push(attempt.target);
    }
  }
  const boostTargets =
    masteredTargets.length >= 2
      ? masteredTargets.slice(0, 4)
      : ['A', 'b', 'm', 'cat'];

  worksheets.push({
    id: 'ws_confidence_boost',
    title: masteredTargets.length >= 2 ? 'Write Alone Challenge' : 'Daily Confidence Mix',
    focus: 'Independent Writing',
    reason:
      masteredTargets.length >= 2
        ? `You did great tracing ${boostTargets.join(', ')} — try them without guides!`
        : 'A calm mix of letters and a short word to keep building confidence.',
    icon: 'trophy-outline',
    color: '#16A34A',
    softColor: '#DCFCE7',
    difficulty: masteredTargets.length >= 2 ? 'confident' : 'starter',
    showGhostLetter: masteredTargets.length < 2,
    showGuideArrows: false,
    items: boostTargets.map((target) => {
      const isDigit = /^\d$/.test(target);
      return {
        target,
        category: target.length > 1 ? 'words' : isDigit ? 'numbers' : 'letters',
        letterCase:
          target.length === 1 && !isDigit
            ? target === target.toUpperCase()
              ? 'uppercase'
              : 'lowercase'
            : target.length > 1
            ? 'lowercase'
            : null,
      };
    }),
  });

  return worksheets;
}
