/**
 * Stroke capture & geometry utilities (Prompt 13).
 *
 * Pure helpers so they are easy to test and reuse later by the
 * letter formation, spacing, and pressure analysis modules.
 *
 * IMPORTANT: Never invent or fake pressure values when a device or stylus
 * does not supply real pressure/force readings.
 */

/**
 * Convert an array of { x, y } points into a smooth SVG path string.
 */
export function pointsToSvgPath(points) {
  if (!Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.5).toFixed(1)} ${(p.y + 0.5).toFixed(1)}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    d += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Extract a real normalized pressure value in (0, 1] from a touch/pointer event,
 * or return `null` when the device does not report pressure.
 */
export function detectPressureFromEvent(nativeEvent) {
  if (!nativeEvent) return null;

  // React Native / iOS / some Android stylus events expose `force`
  if (typeof nativeEvent.force === 'number' && Number.isFinite(nativeEvent.force) && nativeEvent.force > 0) {
    const maxForce =
      typeof nativeEvent.maximumPossibleForce === 'number' && nativeEvent.maximumPossibleForce > 0
        ? nativeEvent.maximumPossibleForce
        : 1;
    const normalized = nativeEvent.force / maxForce;
    if (normalized > 0 && Number.isFinite(normalized)) {
      return Number(Math.min(normalized, 1).toFixed(3));
    }
  }

  // Web PointerEvent / some Android tablets expose `pressure`
  if (typeof nativeEvent.pressure === 'number' && Number.isFinite(nativeEvent.pressure)) {
    // Browsers often send a constant 0.5 for mouse clicks — only treat as real pressure
    // when pointerType is 'pen' (or non-mouse non-zero pressure that varies).
    const pointerType = nativeEvent.pointerType;
    if (pointerType === 'pen' && nativeEvent.pressure > 0) {
      return Number(Math.min(nativeEvent.pressure, 1).toFixed(3));
    }
    if (pointerType === 'touch' && nativeEvent.pressure > 0 && nativeEvent.pressure !== 0.5) {
      return Number(Math.min(nativeEvent.pressure, 1).toFixed(3));
    }
  }

  return null;
}

export function detectPointerType(nativeEvent) {
  if (!nativeEvent) return 'touch';
  if (typeof nativeEvent.pointerType === 'string' && nativeEvent.pointerType) {
    return nativeEvent.pointerType;
  }
  if (typeof nativeEvent.force === 'number' && nativeEvent.force > 0) {
    return 'stylus_or_force_touch';
  }
  return 'touch';
}

export function getStrokeBounds(points) {
  if (!Array.isArray(points) || points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    minX: Number(minX.toFixed(1)),
    minY: Number(minY.toFixed(1)),
    maxX: Number(maxX.toFixed(1)),
    maxY: Number(maxY.toFixed(1)),
    width: Number((maxX - minX).toFixed(1)),
    height: Number((maxY - minY).toFixed(1)),
  };
}

export function getStrokeLength(points) {
  if (!Array.isArray(points) || points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return Number(total.toFixed(1));
}

/**
 * Proportionally scale captured strokes when the canvas resizes (e.g. screen rotation)
 * so ink stays aligned with the lined-paper guides instead of clipping.
 */
export function scaleStrokes(strokes, fromSize, toSize) {
  if (!Array.isArray(strokes) || strokes.length === 0) return strokes;
  const oldW = fromSize?.width || 0;
  const oldH = fromSize?.height || 0;
  const newW = toSize?.width || 0;
  const newH = toSize?.height || 0;
  if (oldW <= 0 || oldH <= 0 || newW <= 0 || newH <= 0) return strokes;

  const scaleX = newW / oldW;
  const scaleY = newH / oldH;

  return strokes.map((stroke) => ({
    ...stroke,
    points: Array.isArray(stroke.points)
      ? stroke.points.map((p) => ({
          ...p,
          x: Number((p.x * scaleX).toFixed(2)),
          y: Number((p.y * scaleY).toFixed(2)),
        }))
      : [],
  }));
}

/**
 * Summarize captured strokes and honest device capabilities.
 */
export function buildAttemptCapture({
  childId,
  target,
  category,
  difficulty,
  mode,
  guidesShown,
  strokes,
  canvasSize,
}) {
  const safeStrokes = Array.isArray(strokes) ? strokes : [];
  const pointerTypeSet = new Set();
  const pressureValues = [];
  let totalPoints = 0;
  let firstTime = Infinity;
  let lastTime = 0;

  const enrichedStrokes = safeStrokes.map((stroke, idx) => {
    const pts = Array.isArray(stroke.points) ? stroke.points : [];
    totalPoints += pts.length;
    if (stroke.pointerType) {
      pointerTypeSet.add(stroke.pointerType);
    }
    let sStart = Infinity;
    let sEnd = 0;
    for (const p of pts) {
      if (typeof p.t === 'number') {
        if (p.t < sStart) sStart = p.t;
        if (p.t > sEnd) sEnd = p.t;
        if (p.t < firstTime) firstTime = p.t;
        if (p.t > lastTime) lastTime = p.t;
      }
      if (typeof p.pressure === 'number' && Number.isFinite(p.pressure) && p.pressure > 0) {
        pressureValues.push(p.pressure);
      }
    }
    return {
      index: idx,
      pointerType: stroke.pointerType || 'touch',
      points: pts,
      durationMs: sEnd >= sStart && Number.isFinite(sStart) ? Math.max(0, Math.round(sEnd - sStart)) : 0,
      length: getStrokeLength(pts),
      bounds: getStrokeBounds(pts),
    };
  });

  const pressureSupported = pressureValues.length > 0;
  const pressureSummary = pressureSupported
    ? {
        supported: true,
        readingCount: pressureValues.length,
        min: Number(Math.min(...pressureValues).toFixed(3)),
        max: Number(Math.max(...pressureValues).toFixed(3)),
        avg: Number(
          (pressureValues.reduce((sum, v) => sum + v, 0) / pressureValues.length).toFixed(3)
        ),
      }
    : {
        supported: false,
        readingCount: 0,
        min: null,
        max: null,
        avg: null,
      };

  return {
    id: `attempt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    childId: childId || null,
    target,
    category,
    difficulty,
    mode, // 'tracing' | 'independent'
    guidesShown: Boolean(guidesShown),
    canvasSize,
    strokes: enrichedStrokes,
    deviceInput: {
      pointerTypes: Array.from(pointerTypeSet),
      pressureSupported,
      pressureSummary,
      strokeCount: enrichedStrokes.length,
      totalPoints,
      durationMs: lastTime >= firstTime && Number.isFinite(firstTime) ? Math.round(lastTime - firstTime) : 0,
    },
    createdAt: new Date().toISOString(),
  };
}
