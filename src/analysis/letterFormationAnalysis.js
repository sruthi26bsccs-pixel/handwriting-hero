/**
 * Letter Formation Analysis Module
 *
 * Compares submitted handwriting strokes against the selected normalized
 * template (A–Z, a–z, 0–9) in a scale- and position-invariant way.
 *
 * Evaluates:
 *  - Completeness / stroke coverage (did the child draw enough of the letter?)
 *  - Shape accuracy (how closely do drawn points match the template shape?)
 *  - Stroke direction (top-to-bottom / left-to-right alignment vs reversed)
 *  - Start-point proximity (did the child start near the green dot?)
 *  - Stroke count guidance (gentle hint if extra/missing strokes)
 *
 * Status values:
 *  - 'good'
 *  - 'needs_practice'
 *  - 'insufficient_data'
 *  - 'not_available' (e.g. multi-letter words without single-char template)
 */

import { getTemplateStrokes } from '../data/letterTemplates';
import { getStrokeLength } from '../utils/strokeUtils';

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Resample a polyline into `targetCount` evenly spaced points.
 */
export function resamplePoints(points, targetCount = 24) {
  if (!Array.isArray(points) || points.length === 0) return [];
  if (points.length === 1) {
    return Array.from({ length: targetCount }, () => ({ x: points[0].x, y: points[0].y }));
  }

  const totalLen = getStrokeLength(points);
  if (totalLen < 0.001) {
    return Array.from({ length: targetCount }, () => ({ x: points[0].x, y: points[0].y }));
  }

  const step = totalLen / (targetCount - 1);
  const result = [{ x: points[0].x, y: points[0].y }];
  let accum = 0;
  let prev = { x: points[0].x, y: points[0].y };

  let i = 1;
  while (i < points.length && result.length < targetCount) {
    const curr = { x: points[i].x, y: points[i].y };
    const segLen = dist(prev, curr);
    if (accum + segLen >= step && segLen > 0) {
      const t = (step - accum) / segLen;
      const interp = {
        x: prev.x + t * (curr.x - prev.x),
        y: prev.y + t * (curr.y - prev.y),
      };
      result.push(interp);
      prev = interp;
      accum = 0;
    } else {
      accum += segLen;
      prev = curr;
      i += 1;
    }
  }

  while (result.length < targetCount) {
    const last = points[points.length - 1];
    result.push({ x: last.x, y: last.y });
  }
  return result.slice(0, targetCount);
}

/**
 * Normalize a set of strokes into a 0..100 box preserving aspect ratio
 * and centered inside the box.
 */
export function normalizeStrokeSet(strokes) {
  const allPts = [];
  for (const s of strokes) {
    for (const p of s) {
      allPts.push(p);
    }
  }
  if (allPts.length === 0) return [];

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of allPts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  const w = maxX - minX;
  const h = maxY - minY;
  const span = Math.max(w, h, 1);
  const scale = 80 / span;
  const padX = 10 + (80 - w * scale) / 2;
  const padY = 10 + (80 - h * scale) / 2;

  return strokes.map((s) =>
    s.map((p) => ({
      x: (p.x - minX) * scale + padX,
      y: (p.y - minY) * scale + padY,
    }))
  );
}

function minDistanceToSet(point, targetPoints) {
  let best = Infinity;
  for (const tp of targetPoints) {
    const d = dist(point, tp);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Compute mean cosine similarity between two equal-length resampled polylines.
 */
function directionSimilarity(userPts, templatePts) {
  const n = Math.min(userPts.length, templatePts.length);
  if (n < 2) return 0;

  let dotSum = 0;
  let count = 0;
  for (let i = 1; i < n; i += 1) {
    const ux = userPts[i].x - userPts[i - 1].x;
    const uy = userPts[i].y - userPts[i - 1].y;
    const tx = templatePts[i].x - templatePts[i - 1].x;
    const ty = templatePts[i].y - templatePts[i - 1].y;
    const uMag = Math.hypot(ux, uy);
    const tMag = Math.hypot(tx, ty);
    if (uMag > 0.25 && tMag > 0.25) {
      dotSum += (ux * tx + uy * ty) / (uMag * tMag);
      count += 1;
    }
  }
  if (count === 0) return 0;
  return dotSum / count; // range [-1, 1]
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Analyse letter formation for a captured attempt.
 */
export function analyzeLetterFormation({ target, strokes }) {
  const cleanTarget = typeof target === 'string' ? target.trim() : '';
  if (!cleanTarget) {
    return {
      status: 'insufficient_data',
      score: null,
      issues: [],
      strengths: [],
      summary: 'No target letter was selected for comparison.',
      details: null,
    };
  }

  const safeStrokes = Array.isArray(strokes)
    ? strokes.filter((s) => Array.isArray(s.points) && s.points.length > 0)
    : [];

  if (safeStrokes.length === 0) {
    return {
      status: 'insufficient_data',
      score: null,
      issues: ['incomplete_strokes'],
      strengths: [],
      summary: 'Try drawing the letter on the canvas first so we can check its shape.',
      details: null,
    };
  }

  // Multi-letter words: evaluate general completeness without faking single-letter scores
  if (cleanTarget.length > 1) {
    const totalLen = safeStrokes.reduce((sum, s) => sum + getStrokeLength(s.points), 0);
    const totalPts = safeStrokes.reduce((sum, s) => sum + s.points.length, 0);
    if (totalPts < 6 || totalLen < 40) {
      return {
        status: 'insufficient_data',
        score: null,
        issues: ['incomplete_strokes'],
        strengths: [],
        summary: 'Your word looks very short — try finishing all the letters for a full check.',
        details: { expectedStrokes: null, drawnStrokes: safeStrokes.length },
      };
    }
    return {
      status: 'not_available',
      score: null,
      issues: [],
      strengths: ['word_completed'],
      summary: `Great effort writing "${cleanTarget}"! Single-letter formation checking works best on individual letters and numbers, while spacing is checked for words.`,
      details: { expectedStrokes: null, drawnStrokes: safeStrokes.length },
    };
  }

  const rawTemplate = getTemplateStrokes(cleanTarget);
  if (!rawTemplate || rawTemplate.length === 0) {
    return {
      status: 'not_available',
      score: null,
      issues: [],
      strengths: [],
      summary: `Formation guide data is not available for "${cleanTarget}".`,
      details: null,
    };
  }

  const userPointArrays = safeStrokes.map((s) => s.points);
  const totalUserPoints = userPointArrays.reduce((sum, arr) => sum + arr.length, 0);
  const totalUserLength = userPointArrays.reduce((sum, arr) => sum + getStrokeLength(arr), 0);

  if (totalUserPoints < 4 || totalUserLength < 25) {
    return {
      status: 'insufficient_data',
      score: null,
      issues: ['incomplete_strokes'],
      strengths: [],
      summary: 'That looks like a quick mark! Try drawing the whole letter slowly so we can give helpful tips.',
      details: { expectedStrokes: rawTemplate.length, drawnStrokes: safeStrokes.length },
    };
  }

  const templatePointArrays = rawTemplate.map((pts) => pts.map(([x, y]) => ({ x, y })));
  const normUser = normalizeStrokeSet(userPointArrays);
  const normTemplate = normalizeStrokeSet(templatePointArrays);

  const resampledUser = normUser.map((pts) => resamplePoints(pts, 24));
  const resampledTemplate = normTemplate.map((pts) => resamplePoints(pts, 24));

  const flatUser = resampledUser.flat();
  const flatTemplate = resampledTemplate.flat();

  // 1. Coverage: fraction of template points close to user ink
  const COVER_RADIUS = 16;
  let covered = 0;
  let templateToUserSum = 0;
  for (const tp of flatTemplate) {
    const d = minDistanceToSet(tp, flatUser);
    templateToUserSum += d;
    if (d <= COVER_RADIUS) covered += 1;
  }
  const coverage = covered / flatTemplate.length;
  const avgTemplateToUser = templateToUserSum / flatTemplate.length;

  // 2. Precision: how close user ink stays to the template
  let userToTemplateSum = 0;
  for (const up of flatUser) {
    userToTemplateSum += minDistanceToSet(up, flatTemplate);
  }
  const avgUserToTemplate = userToTemplateSum / flatUser.length;

  // Chamfer-style symmetric shape distance (lower is better)
  const symmetricDist = (avgTemplateToUser + avgUserToTemplate) / 2;
  const shapeScore = clampScore(100 - Math.max(0, symmetricDist - 4) * 3.1);

  // 3. Stroke direction & start-point alignment
  // Match each template stroke to its closest drawn stroke
  let dirScoreSum = 0;
  let reversedCount = 0;
  let startDistSum = 0;
  const matchedIndices = new Set();

  for (const tStroke of resampledTemplate) {
    let bestIdx = -1;
    let bestScore = Infinity;
    let bestDir = 0;
    let bestRevDir = 0;

    for (let u = 0; u < resampledUser.length; u += 1) {
      const uStroke = resampledUser[u];
      const forwardDist =
        tStroke.reduce((sum, tp, idx) => sum + dist(tp, uStroke[idx]), 0) / tStroke.length;
      const revStroke = [...uStroke].reverse();
      const reverseDist =
        tStroke.reduce((sum, tp, idx) => sum + dist(tp, revStroke[idx]), 0) / tStroke.length;
      const minD = Math.min(forwardDist, reverseDist);
      if (minD < bestScore) {
        bestScore = minD;
        bestIdx = u;
        bestDir = directionSimilarity(uStroke, tStroke);
        bestRevDir = directionSimilarity(revStroke, tStroke);
      }
    }

    if (bestIdx >= 0) {
      matchedIndices.add(bestIdx);
      const userStart = resampledUser[bestIdx][0];
      startDistSum += dist(userStart, tStroke[0]);
      if (bestDir < -0.25 && bestRevDir > bestDir + 0.45) {
        reversedCount += 1;
        dirScoreSum += 0.25;
      } else {
        dirScoreSum += Math.max(0, (bestDir + 1) / 2);
      }
    }
  }

  const directionScore = clampScore((dirScoreSum / resampledTemplate.length) * 100);
  const avgStartDist = startDistSum / resampledTemplate.length;

  // 4. Stroke count check (tolerant: single-stroke letters drawn in 2 pieces still fine)
  const expectedCount = rawTemplate.length;
  const drawnCount = safeStrokes.length;
  const countDiff = Math.abs(drawnCount - expectedCount);
  const strokeCountScore = clampScore(countDiff === 0 ? 100 : countDiff === 1 ? 82 : Math.max(45, 100 - countDiff * 18));

  // Combined score weighted toward shape & coverage
  const overallScore = clampScore(
    shapeScore * 0.42 +
      coverage * 100 * 0.28 +
      directionScore * 0.2 +
      strokeCountScore * 0.1
  );

  // Identify specific issues & strengths honestly
  const issues = [];
  const strengths = [];

  if (coverage < 0.62) {
    issues.push('incomplete_strokes');
  } else {
    strengths.push('complete_shape');
  }

  if (shapeScore < 62) {
    issues.push('shape_mismatch');
  } else if (shapeScore >= 78) {
    strengths.push('great_shape');
  }

  if (reversedCount > 0 || directionScore < 55) {
    issues.push('stroke_direction');
  } else if (directionScore >= 78) {
    strengths.push('good_direction');
  }

  if (avgStartDist > 26 && reversedCount === 0) {
    issues.push('start_position');
  } else if (avgStartDist <= 16) {
    strengths.push('good_start');
  }

  if (drawnCount < expectedCount && expectedCount > 1 && coverage < 0.78) {
    issues.push('missing_strokes');
  }

  const status = overallScore >= 72 && issues.length <= 1 ? 'good' : 'needs_practice';

  let summary = '';
  if (status === 'good') {
    summary = `Lovely "${target}"! Your shape and strokes look clear and steady.`;
  } else if (issues.includes('incomplete_strokes')) {
    summary = `Good start on "${target}" — try completing the full shape using the dotted guide.`;
  } else if (issues.includes('stroke_direction')) {
    summary = `Nice try on "${target}"! Follow the green dot and arrows to trace in the matching direction.`;
  } else if (issues.includes('shape_mismatch')) {
    summary = `Keep practising "${target}" — tracing slowly over the faint guide will help make the shape even clearer.`;
  } else {
    summary = `Nice effort on "${target}"! One more calm try following the starting dot will make it shine.`;
  }

  return {
    status,
    score: overallScore,
    issues,
    strengths,
    summary,
    details: {
      shapeScore,
      coveragePercent: clampScore(coverage * 100),
      directionScore,
      strokeCountScore,
      expectedStrokes: expectedCount,
      drawnStrokes: drawnCount,
      reversedStrokes: reversedCount,
      avgStartDistance: Number(avgStartDist.toFixed(1)),
    },
  };
}
