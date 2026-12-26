/**
 * Writing Pressure Analysis Module
 *
 * Analyses stylus / force-sensitive touch pressure ONLY when real readings
 * were reported by the device hardware.
 *
 * When pressure data is missing or unsupported, clearly marks the feature as
 * unsupported (`status: 'unsupported'`) and never invents readings.
 *
 * Status values:
 *  - 'comfortable'
 *  - 'too_light'
 *  - 'too_heavy'
 *  - 'inconsistent'
 *  - 'unsupported'
 */

export function analyzeWritingPressure({ strokes }) {
  const safeStrokes = Array.isArray(strokes) ? strokes : [];
  const readings = [];

  for (const stroke of safeStrokes) {
    const pts = Array.isArray(stroke?.points) ? stroke.points : [];
    for (const p of pts) {
      if (typeof p.pressure === 'number' && Number.isFinite(p.pressure) && p.pressure > 0) {
        readings.push(Math.min(1, p.pressure));
      }
    }
  }

  if (readings.length < 3) {
    const partial = readings.length > 0;
    return {
      status: 'unsupported',
      supported: false,
      score: null,
      summary: partial
        ? 'There were not enough pressure readings from this quick stroke to analyse comfortably.'
        : 'Pressure sensing is not supported on this device or input method. That is completely fine — keep enjoying your practice!',
      guidance: partial
        ? 'Try a slightly slower stroke so your stylus can share steady pressure readings.'
        : 'Try a pressure-sensitive stylus and tablet if you want pressure coaching later.',
      details: {
        readingCount: readings.length,
        avg: null,
        min: null,
        max: null,
        stdDev: null,
      },
    };
  }

  const avg = readings.reduce((sum, v) => sum + v, 0) / readings.length;
  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const variance =
    readings.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / readings.length;
  const stdDev = Math.sqrt(variance);

  let status = 'comfortable';
  let score = 92;
  let summary = 'Your stylus pressure feels smooth and comfortable!';
  let guidance = 'Keep holding your stylus gently with relaxed fingers.';

  if (avg < 0.25) {
    status = 'too_light';
    score = 68;
    summary = 'Your touch was very gentle — a tiny bit more press will help your letters stand out clearly.';
    guidance = 'Rest your stylus tip softly and glide with steady, calm pressure.';
  } else if (avg > 0.8) {
    status = 'too_heavy';
    score = 65;
    summary = 'You pressed quite firmly! Relaxing your hand a little will make writing easier and comfier.';
    guidance = 'Try a quick finger wiggle, then glide gently like painting with a soft brush.';
  } else if (stdDev > 0.24) {
    status = 'inconsistent';
    score = 70;
    summary = 'Your pressure switched between very soft and very firm. Aim for one steady feel.';
    guidance = 'Trace a slow wave line while keeping your hand relaxed from start to finish.';
  } else {
    const centerPenalty = Math.max(0, Math.abs(avg - 0.52) - 0.15) * 40;
    score = Math.max(78, Math.min(100, Math.round(96 - centerPenalty - stdDev * 30)));
  }

  return {
    status,
    supported: true,
    score,
    summary,
    guidance,
    details: {
      readingCount: readings.length,
      avg: Number(avg.toFixed(3)),
      min: Number(min.toFixed(3)),
      max: Number(max.toFixed(3)),
      stdDev: Number(stdDev.toFixed(3)),
    },
  };
}
