import { analyzeLetterFormation } from './letterFormationAnalysis';
import { analyzeSpacing } from './spacingAnalysis';
import { analyzeWritingPressure } from './pressureAnalysis';
import { buildGentleFeedback } from './feedbackBuilder';

/**
 * Orchestrates all available handwriting analyses on a captured attempt
 * and returns a structured, gentle feedback summary.
 */
export function analyzeAttempt(attempt) {
  const formation = analyzeLetterFormation({
    target: attempt?.target,
    strokes: attempt?.strokes,
  });

  const spacing = analyzeSpacing({
    target: attempt?.target,
    strokes: attempt?.strokes,
    canvasSize: attempt?.canvasSize,
  });

  const pressure = analyzeWritingPressure({
    strokes: attempt?.strokes,
  });

  const feedback = buildGentleFeedback({
    target: attempt?.target,
    mode: attempt?.mode,
    formation,
    spacing,
    pressure,
  });

  return {
    analysis: {
      formation,
      spacing,
      pressure,
    },
    feedback,
  };
}
