/**
 * Spacing Analysis Module
 *
 * Groups strokes into letter clusters horizontally and measures gaps between
 * consecutive letters (and words when spaces exist).
 *
 * Avoids inventing a score when the sample is a single letter or not clear
 * enough to reliably cluster.
 *
 * Status values:
 *  - 'balanced'
 *  - 'too_tight'
 *  - 'too_wide'
 *  - 'inconsistent'
 *  - 'not_applicable' (single letter/number)
 *  - 'insufficient_data'
 */

import { getStrokeBounds } from '../utils/strokeUtils';

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/**
 * Group strokes into left-to-right letter clusters based on horizontal overlap
 * or very small horizontal distance relative to height.
 */
export function clusterStrokesByLetter(strokes) {
  const boxes = strokes
    .filter((s) => Array.isArray(s.points) && s.points.length > 0)
    .map((s) => getStrokeBounds(s.points))
    .sort((a, b) => a.minX - b.minX);

  if (boxes.length === 0) return [];

  const heights = boxes.map((b) => Math.max(b.height, 8));
  const refHeight = median(heights);
  // Two strokes belong to the same letter if they overlap horizontally (allowing
  // at most 1px rounding jitter), or if one is a tiny mark directly above/below
  // (like an 'i' dot or 't' crossbar). Small visible gaps stay separate so tight
  // letter spacing is detected accurately instead of being merged away.
  const mergeThreshold = 1;

  const clusters = [];
  for (const box of boxes) {
    const prev = clusters[clusters.length - 1];
    if (!prev) {
      clusters.push({ ...box });
      continue;
    }

    const overlaps = box.minX <= prev.maxX + mergeThreshold;
    const isTinyMarkAbove =
      box.height < refHeight * 0.35 &&
      box.minX >= prev.minX - 6 &&
      box.maxX <= prev.maxX + 6;

    if (overlaps || isTinyMarkAbove) {
      prev.minX = Math.min(prev.minX, box.minX);
      prev.minY = Math.min(prev.minY, box.minY);
      prev.maxX = Math.max(prev.maxX, box.maxX);
      prev.maxY = Math.max(prev.maxY, box.maxY);
      prev.width = prev.maxX - prev.minX;
      prev.height = prev.maxY - prev.minY;
    } else {
      clusters.push({ ...box });
    }
  }

  return clusters;
}

/**
 * Analyse horizontal spacing between letters (and words when present).
 */
export function analyzeSpacing({ target, strokes, canvasSize }) {
  const safeStrokes = Array.isArray(strokes)
    ? strokes.filter((s) => Array.isArray(s.points) && s.points.length > 0)
    : [];

  const cleanTarget = typeof target === 'string' ? target.trim() : '';
  if (!cleanTarget || cleanTarget.length <= 1) {
    return {
      status: 'not_applicable',
      score: null,
      summary: 'Spacing between letters is checked when you practise words. Try a short word next!',
      gaps: [],
      wordGaps: [],
      clusters: [],
    };
  }

  const hasMultipleWords = /\s+/.test(cleanTarget);

  if (safeStrokes.length < 2) {
    return {
      status: 'insufficient_data',
      score: null,
      summary: 'We need a little more writing to check spacing clearly.',
      gaps: [],
      wordGaps: [],
      clusters: [],
    };
  }

  const clusters = clusterStrokesByLetter(safeStrokes);

  // Need at least 2 distinct letter clusters to measure a gap honestly
  if (clusters.length < 2) {
    return {
      status: 'insufficient_data',
      score: null,
      summary: 'Letters look connected together here — try leaving a tiny finger space between each letter so we can check spacing.',
      gaps: [],
      wordGaps: [],
      clusters,
    };
  }

  const letterWidths = clusters.map((c) => Math.max(c.width, 10));
  const refWidth = median(letterWidths);
  const canvasW = canvasSize?.width || 320;

  const allGaps = [];
  for (let i = 1; i < clusters.length; i += 1) {
    const gapPx = Math.max(0, clusters[i].minX - clusters[i - 1].maxX);
    const ratio = gapPx / Math.max(refWidth, 1);
    const isWordGap = hasMultipleWords && ratio >= 1.35;
    let label = 'balanced';
    if (isWordGap) label = 'word_space';
    else if (ratio < 0.16) label = 'tight';
    else if (ratio > 0.72) label = 'wide';

    allGaps.push({
      index: i - 1,
      fromX: Number(clusters[i - 1].maxX.toFixed(1)),
      toX: Number(clusters[i].minX.toFixed(1)),
      widthPx: Number(gapPx.toFixed(1)),
      ratio: Number(ratio.toFixed(2)),
      label,
    });
  }

  const wordGaps = allGaps.filter((g) => g.label === 'word_space');
  const gaps = hasMultipleWords
    ? allGaps.filter((g) => g.label !== 'word_space')
    : allGaps;

  if (gaps.length === 0) {
    return {
      status: 'balanced',
      score: 90,
      summary: 'Nice space between your words! Try writing a couple more letters to check letter spacing too.',
      gaps: allGaps,
      wordGaps,
      clusters,
      details: {
        clusterCount: clusters.length,
        expectedLetters: cleanTarget.replace(/\s+/g, '').length,
        avgGapPx: Number((allGaps.reduce((s, g) => s + g.widthPx, 0) / allGaps.length).toFixed(1)),
        avgGapRatio: Number((allGaps.reduce((s, g) => s + g.ratio, 0) / allGaps.length).toFixed(2)),
        consistencyStdDev: 0,
        canvasWidth: canvasW,
        wordGapCount: wordGaps.length,
      },
    };
  }

  const ratios = gaps.map((g) => g.ratio);
  const avgRatio = ratios.reduce((s, v) => s + v, 0) / ratios.length;
  const variance =
    ratios.reduce((s, v) => s + Math.pow(v - avgRatio, 2), 0) / ratios.length;
  const stdDev = Math.sqrt(variance);

  const tightCount = gaps.filter((g) => g.label === 'tight').length;
  const wideCount = gaps.filter((g) => g.label === 'wide').length;

  let status = 'balanced';
  let summary =
    hasMultipleWords && wordGaps.length > 0
      ? 'Your letter and word spacing look neat and easy to read!'
      : 'Your letter spacing looks neat and easy to read!';
  let score = 92;

  if (stdDev > 0.28 && gaps.length >= 2) {
    status = 'inconsistent';
    summary = 'Some letters sit close while others are far apart. Try keeping one gentle space between every letter.';
    score = 64;
  } else if (tightCount > gaps.length / 2 || avgRatio < 0.18) {
    status = 'too_tight';
    summary = 'Your letters are cuddling a bit close together! Try leaving a tiny finger space between them.';
    score = 60;
  } else if (wideCount > gaps.length / 2 || avgRatio > 0.72) {
    status = 'too_wide';
    summary = 'Your letters have big jumps between them. Bring them a little closer so the word stays together.';
    score = 62;
  } else {
    const closeness = Math.max(0, Math.abs(avgRatio - 0.36) - 0.12);
    score = Math.max(75, Math.min(100, Math.round(96 - closeness * 60 - stdDev * 30)));
  }

  return {
    status,
    score,
    summary,
    gaps: allGaps,
    wordGaps,
    clusters,
    details: {
      clusterCount: clusters.length,
      expectedLetters: cleanTarget.replace(/\s+/g, '').length,
      avgGapPx: Number((gaps.reduce((s, g) => s + g.widthPx, 0) / gaps.length).toFixed(1)),
      avgGapRatio: Number(avgRatio.toFixed(2)),
      consistencyStdDev: Number(stdDev.toFixed(2)),
      canvasWidth: canvasW,
      wordGapCount: wordGaps.length,
    },
  };
}
