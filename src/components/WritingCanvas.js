import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import AppButton from './AppButton';
import { getTemplateStrokes, GUIDE_LINES } from '../data/letterTemplates';
import {
  detectPointerType,
  detectPressureFromEvent,
  pointsToSvgPath,
  scaleStrokes,
} from '../utils/strokeUtils';
import theme from '../theme/theme';

const DESCENDER_CHARS = new Set(['g', 'j', 'p', 'q', 'y']);

/**
 * Helper to compute arrow head triangle points at position (x, y)
 * pointing in the direction of angle (radians).
 */
function buildArrowHead(x, y, angle, size = 7) {
  const tipX = x + Math.cos(angle) * size;
  const tipY = y + Math.sin(angle) * size;
  const leftX = x + Math.cos(angle + Math.PI * 0.78) * size;
  const leftY = y + Math.sin(angle + Math.PI * 0.78) * size;
  const rightX = x + Math.cos(angle - Math.PI * 0.78) * size;
  const rightY = y + Math.sin(angle - Math.PI * 0.78) * size;
  return `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`;
}

/**
 * Map a normalized (0..100, 0..100) coordinate inside the guide box onto
 * actual pixel coordinates of the canvas.
 */
function createGuideMapper(canvasWidth, canvasHeight) {
  const boxSize = Math.min(canvasWidth * 0.82, canvasHeight * 0.88);
  const offsetX = (canvasWidth - boxSize) / 2;
  const offsetY = (canvasHeight - boxSize) / 2;
  const scale = boxSize / 100;

  return {
    boxSize,
    offsetX,
    offsetY,
    scale,
    toX: (nx) => offsetX + nx * scale,
    toY: (ny) => offsetY + ny * scale,
  };
}

/**
 * Lightweight read-only preview of a captured handwriting attempt.
 */
export function AttemptPreview({ strokes = [], canvasSize, height = 170 }) {
  const origW = canvasSize?.width || 320;
  const origH = canvasSize?.height || 260;

  return (
    <View style={styles.previewFrame}>
      <Svg
        width="100%"
        height={height}
        viewBox={`0 0 ${origW} ${origH}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <Rect x="0" y="0" width={origW} height={origH} fill={theme.colors.canvasPaper} rx="12" />
        <Line
          x1="16"
          y1={origH * 0.22}
          x2={origW - 16}
          y2={origH * 0.22}
          stroke={theme.colors.guideLine}
          strokeWidth="2"
        />
        <Line
          x1="16"
          y1={origH * 0.5}
          x2={origW - 16}
          y2={origH * 0.5}
          stroke={theme.colors.guideMidline}
          strokeWidth="1.5"
          strokeDasharray="6,6"
        />
        <Line
          x1="16"
          y1={origH * 0.78}
          x2={origW - 16}
          y2={origH * 0.78}
          stroke={theme.colors.guideBaseline}
          strokeWidth="2"
          opacity="0.65"
        />
        {strokes.map((stroke, idx) => (
          <Path
            key={`preview-stroke-${idx}`}
            d={pointsToSvgPath(stroke.points)}
            stroke={theme.colors.ink}
            strokeWidth={Math.max(4, origW * 0.016)}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
    </View>
  );
}

/**
 * Interactive, responsive handwriting canvas (Prompts 11, 12, 13).
 *
 * - Supports finger & stylus on Android/iOS via PanResponder.
 * - Supports mouse, touch & stylus on Web via Pointer Events (capturing real
 *   `pointerType` and `pressure` when available).
 * - Never invents pressure readings when hardware does not report them.
 */
export default function WritingCanvas({
  target = 'A',
  showGhostLetter = true,
  showGuideArrows = true,
  onSubmit,
  onDrawingStateChange,
  onInputInfoChange,
  submitLabel = 'Submit',
  minHeight = 260,
  maxHeight = 400,
}) {
  const [canvasSize, setCanvasSize] = useState({ width: 320, height: 280 });
  const [strokes, setStrokes] = useState([]);
  const [activeStroke, setActiveStroke] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const activeStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);
  const canvasBoxRef = useRef(null);
  const pressureSeenRef = useRef(false);
  const lastPointerTypeRef = useRef(null);

  const isWord = target && target.length > 1;
  const hasDescender = useMemo(
    () => target.split('').some((ch) => DESCENDER_CHARS.has(ch)),
    [target]
  );

  const templateStrokes = useMemo(
    () => (isWord ? [] : getTemplateStrokes(target)),
    [isWord, target]
  );

  const mapper = useMemo(
    () => createGuideMapper(canvasSize.width, canvasSize.height),
    [canvasSize.width, canvasSize.height]
  );

  const notifyInputInfo = useCallback(
    (pointerType, pressure) => {
      if (pressure !== null) {
        pressureSeenRef.current = true;
      }
      if (pointerType) {
        lastPointerTypeRef.current = pointerType;
      }
      if (onInputInfoChange) {
        onInputInfoChange({
          pointerType: lastPointerTypeRef.current || 'touch',
          pressureDetected: pressureSeenRef.current,
          lastPressure: pressure,
        });
      }
    },
    [onInputInfoChange]
  );

  const clampPoint = useCallback(
    (x, y) => ({
      x: Math.max(2, Math.min(canvasSize.width - 2, x)),
      y: Math.max(2, Math.min(canvasSize.height - 2, y)),
    }),
    [canvasSize.width, canvasSize.height]
  );

  const startStroke = useCallback(
    (rawX, rawY, nativeEvent) => {
      const { x, y } = clampPoint(rawX, rawY);
      const pressure = detectPressureFromEvent(nativeEvent);
      const pointerType = detectPointerType(nativeEvent);
      const point = { x, y, t: Date.now(), pressure };

      const stroke = { pointerType, points: [point] };
      activeStrokeRef.current = stroke;
      isDrawingRef.current = true;
      setActiveStroke(stroke);
      setStatusMessage('');
      if (onDrawingStateChange) onDrawingStateChange(true);
      notifyInputInfo(pointerType, pressure);
    },
    [clampPoint, notifyInputInfo, onDrawingStateChange]
  );

  const moveStroke = useCallback(
    (rawX, rawY, nativeEvent) => {
      if (!isDrawingRef.current || !activeStrokeRef.current) return;
      const { x, y } = clampPoint(rawX, rawY);
      const prevPoints = activeStrokeRef.current.points;
      const last = prevPoints[prevPoints.length - 1];

      // Skip ultra-tiny jitter points (< 1.5px) for smooth paths and smaller storage.
      if (last && Math.hypot(x - last.x, y - last.y) < 1.5) return;

      const pressure = detectPressureFromEvent(nativeEvent);
      const pointerType = detectPointerType(nativeEvent);
      const nextPoint = { x, y, t: Date.now(), pressure };
      const updated = {
        ...activeStrokeRef.current,
        pointerType: pointerType || activeStrokeRef.current.pointerType,
        points: [...prevPoints, nextPoint],
      };

      activeStrokeRef.current = updated;
      setActiveStroke(updated);
      notifyInputInfo(pointerType, pressure);
    },
    [clampPoint, notifyInputInfo]
  );

  const finishStroke = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setActiveStroke(null);
    if (finished && finished.points.length > 0) {
      setStrokes((prev) => [...prev, finished]);
    }
    if (onDrawingStateChange) onDrawingStateChange(false);
  }, [onDrawingStateChange]);

  // Helper to get relative coordinates for Web pointer events
  const getWebLocalPoint = (event) => {
    const rect = event.currentTarget?.getBoundingClientRect?.();
    if (rect) {
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }
    return {
      x: event.nativeEvent?.offsetX ?? 0,
      y: event.nativeEvent?.offsetY ?? 0,
    };
  };

  // Web pointer handlers (mouse, touch, and real pen pressure)
  const webHandlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e) => {
            if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
            e.preventDefault?.();
            try {
              e.currentTarget?.setPointerCapture?.(e.pointerId);
            } catch {
              // ignore if unsupported
            }
            const { x, y } = getWebLocalPoint(e);
            startStroke(x, y, e.nativeEvent || e);
          },
          onPointerMove: (e) => {
            if (!isDrawingRef.current) return;
            e.preventDefault?.();
            const { x, y } = getWebLocalPoint(e);
            moveStroke(x, y, e.nativeEvent || e);
          },
          onPointerUp: () => {
            finishStroke();
          },
          onPointerCancel: () => {
            finishStroke();
          },
          onPointerLeave: (e) => {
            if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) return;
            finishStroke();
          },
        }
      : {};

  // Native responder handlers (Android / iOS finger & stylus)
  const nativeHandlers =
    Platform.OS !== 'web'
      ? {
          onStartShouldSetResponder: () => true,
          onMoveShouldSetResponder: () => true,
          onResponderTerminationRequest: () => false,
          onResponderGrant: (e) => {
            const { locationX, locationY } = e.nativeEvent;
            startStroke(locationX, locationY, e.nativeEvent);
          },
          onResponderMove: (e) => {
            const { locationX, locationY } = e.nativeEvent;
            moveStroke(locationX, locationY, e.nativeEvent);
          },
          onResponderRelease: () => {
            finishStroke();
          },
          onResponderTerminate: () => {
            finishStroke();
          },
        }
      : {};

  const handleLayout = (event) => {
    const width = Math.floor(event.nativeEvent.layout.width);
    if (width <= 0) return;
    const idealHeight = isWord
      ? Math.round(width * 0.44)
      : Math.round(width * 0.62);
    const height = Math.max(minHeight, Math.min(maxHeight, idealHeight));
    if (width !== canvasSize.width || height !== canvasSize.height) {
      const nextSize = { width, height };
      setStrokes((prev) => scaleStrokes(prev, canvasSize, nextSize));
      if (activeStrokeRef.current) {
        const [scaledActive] = scaleStrokes([activeStrokeRef.current], canvasSize, nextSize);
        activeStrokeRef.current = scaledActive;
        setActiveStroke(scaledActive);
      }
      setCanvasSize(nextSize);
    }
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    setStrokes((prev) => prev.slice(0, -1));
    setStatusMessage('Last stroke removed.');
  };

  const handleClear = () => {
    if (strokes.length === 0 && !activeStroke) return;
    setStrokes([]);
    setActiveStroke(null);
    activeStrokeRef.current = null;
    setStatusMessage('Canvas cleared — ready for a fresh try!');
  };

  const handleSubmit = () => {
    if (strokes.length === 0) {
      setStatusMessage('Draw something on the paper first, then tap Submit!');
      return;
    }
    setStatusMessage('');
    if (onSubmit) {
      onSubmit({ strokes, canvasSize });
    }
  };

  // Compute guide line Y positions in canvas coordinates
  const topY = mapper.toY(GUIDE_LINES.top);
  const midY = mapper.toY(GUIDE_LINES.mid);
  const baseY = mapper.toY(GUIDE_LINES.base);
  const descY = mapper.toY(GUIDE_LINES.descender);

  const penWidth = Math.max(7, Math.min(11, Math.round(canvasSize.width * 0.022)));

  // Font size for faint word/letter ghost guide
  const ghostFontSize = isWord
    ? Math.min(
        Math.round((baseY - topY) * 1.1),
        Math.round((canvasSize.width * 0.78) / Math.max(target.length * 0.62, 1))
      )
    : Math.round((baseY - topY) * 1.24);

  const renderedStrokes = activeStroke ? [...strokes, activeStroke] : strokes;

  return (
    <View style={styles.wrapper}>
      <View
        ref={canvasBoxRef}
        onLayout={handleLayout}
        style={[
          styles.canvasSurface,
          { height: canvasSize.height },
          Platform.OS === 'web' && styles.webNoSelect,
        ]}
        accessibilityLabel={`Writing area for ${target}. Draw with your finger or stylus.`}
        {...nativeHandlers}
        {...webHandlers}
      >
        <Svg width={canvasSize.width} height={canvasSize.height}>
          {/* Paper background */}
          <Rect
            x="0"
            y="0"
            width={canvasSize.width}
            height={canvasSize.height}
            fill={theme.colors.canvasPaper}
            rx={theme.radii.lg}
          />

          {/* Lined-paper guides */}
          <Line
            x1="18"
            y1={topY}
            x2={canvasSize.width - 18}
            y2={topY}
            stroke={theme.colors.guideLine}
            strokeWidth="2"
          />
          <Line
            x1="18"
            y1={midY}
            x2={canvasSize.width - 18}
            y2={midY}
            stroke={theme.colors.guideMidline}
            strokeWidth="1.8"
            strokeDasharray="8,7"
          />
          <Line
            x1="18"
            y1={baseY}
            x2={canvasSize.width - 18}
            y2={baseY}
            stroke={theme.colors.guideBaseline}
            strokeWidth="2.5"
            opacity="0.7"
          />
          {hasDescender ? (
            <Line
              x1="18"
              y1={descY}
              x2={canvasSize.width - 18}
              y2={descY}
              stroke={theme.colors.guideLine}
              strokeWidth="1.5"
              strokeDasharray="4,6"
            />
          ) : null}

          {/* Faint example letter or word for tracing */}
          {showGhostLetter ? (
            isWord || templateStrokes.length === 0 ? (
              <SvgText
                x={canvasSize.width / 2}
                y={baseY}
                fill={theme.colors.ghostLetter}
                opacity={0.75}
                fontSize={ghostFontSize}
                fontWeight="600"
                textAnchor="middle"
                letterSpacing={isWord ? 6 : 0}
              >
                {target}
              </SvgText>
            ) : (
              <G opacity={0.48}>
                {templateStrokes.map((pts, idx) => {
                  const mappedPts = pts.map(([nx, ny]) => ({
                    x: mapper.toX(nx),
                    y: mapper.toY(ny),
                  }));
                  return (
                    <Path
                      key={`ghost-path-${idx}`}
                      d={pointsToSvgPath(mappedPts)}
                      stroke={theme.colors.ghostLetter}
                      strokeWidth={Math.max(14, penWidth * 2.1)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  );
                })}
              </G>
            )
          ) : null}

          {/* Optional directional guide arrows & numbered starting dots */}
          {showGuideArrows && templateStrokes.length > 0 ? (
            <G>
              {templateStrokes.map((pts, idx) => {
                if (pts.length < 2) return null;
                const start = pts[0];
                const sx = mapper.toX(start[0]);
                const sy = mapper.toY(start[1]);

                // Dashed guide line showing path direction
                const mappedPts = pts.map(([nx, ny]) => ({
                  x: mapper.toX(nx),
                  y: mapper.toY(ny),
                }));
                const guidePath = pointsToSvgPath(mappedPts);

                // Arrowhead positioned near the first ~35% segment
                const p0 = mappedPts[0];
                const p1 = mappedPts[1];
                const segDx = p1.x - p0.x;
                const segDy = p1.y - p0.y;
                const segLen = Math.hypot(segDx, segDy);
                const arrowAngle = Math.atan2(segDy, segDx);
                const t = segLen > 34 ? 0.55 : 0.7;
                const ax = p0.x + segDx * t;
                const ay = p0.y + segDy * t;

                return (
                  <G key={`guide-${idx}`}>
                    <Path
                      d={guidePath}
                      stroke={theme.colors.arrowGuide}
                      strokeWidth="2"
                      strokeDasharray="6,6"
                      opacity="0.55"
                      fill="none"
                    />
                    {segLen > 12 ? (
                      <Polygon
                        points={buildArrowHead(ax, ay, arrowAngle, 7.5)}
                        fill={theme.colors.arrowGuide}
                        opacity="0.85"
                      />
                    ) : null}
                    <Circle
                      cx={sx}
                      cy={sy}
                      r="11"
                      fill={theme.colors.startDot}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <SvgText
                      x={sx}
                      y={sy + 4}
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      {idx + 1}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          ) : null}

          {/* Helpful left-side starting dot for short words */}
          {showGuideArrows && isWord && showGhostLetter ? (
            <Circle
              cx={Math.max(36, canvasSize.width * 0.14)}
              cy={midY}
              r="9"
              fill={theme.colors.startDot}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          ) : null}

          {/* Child's drawn strokes */}
          {renderedStrokes.map((stroke, idx) => {
            const pts = stroke.points;
            // Use gentle visual width shift ONLY when real pressure data was recorded
            const realPressures = pts
              .map((p) => p.pressure)
              .filter((v) => typeof v === 'number' && v > 0);
            const strokeWidth =
              realPressures.length > 0
                ? Math.max(
                    4.5,
                    Math.min(
                      15,
                      penWidth * (0.65 + (realPressures.reduce((a, b) => a + b, 0) / realPressures.length) * 0.8)
                    )
                  )
                : penWidth;

            return (
              <Path
                key={`ink-stroke-${idx}`}
                d={pointsToSvgPath(pts)}
                stroke={theme.colors.ink}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            );
          })}
        </Svg>

        {/* Subtle placeholder cue when canvas is completely empty */}
        {strokes.length === 0 && !activeStroke ? (
          <View style={styles.emptyHint} pointerEvents="none">
            <Text style={styles.emptyHintText}>
              {showGhostLetter ? 'Trace here with your finger or stylus' : 'Write here freely'}
            </Text>
          </View>
        ) : null}
      </View>

      {statusMessage ? (
        <Text style={styles.statusMessage} accessibilityLiveRegion="polite">
          {statusMessage}
        </Text>
      ) : null}

      {/* Clear, Undo, and Submit toolbar */}
      <View style={styles.toolbar}>
        <AppButton
          title="Undo"
          icon="arrow-undo-outline"
          variant="outline"
          size="sm"
          fullWidth={false}
          disabled={strokes.length === 0}
          onPress={handleUndo}
          style={styles.toolbarBtn}
          accessibilityLabel="Undo last stroke"
        />
        <AppButton
          title="Clear"
          icon="trash-outline"
          variant="danger"
          size="sm"
          fullWidth={false}
          disabled={strokes.length === 0}
          onPress={handleClear}
          style={styles.toolbarBtn}
          accessibilityLabel="Clear drawing canvas"
        />
        <AppButton
          title={submitLabel}
          icon="checkmark-circle-outline"
          variant="success"
          size="sm"
          fullWidth={false}
          onPress={handleSubmit}
          style={styles.submitBtn}
          accessibilityLabel="Submit your handwriting attempt"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  canvasSurface: {
    width: '100%',
    backgroundColor: theme.colors.canvasPaper,
    borderRadius: theme.radii.lg,
    borderWidth: 2,
    borderColor: theme.colors.guideLine,
    overflow: 'hidden',
    position: 'relative',
    ...theme.shadows.card,
  },
  webNoSelect: {
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'crosshair',
  },
  emptyHint: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  emptyHintText: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.textMuted,
    backgroundColor: 'rgba(255,253,247,0.88)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 3,
    borderRadius: theme.radii.pill,
  },
  statusMessage: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primaryDark,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    fontWeight: '600',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.base,
    flexWrap: 'wrap',
  },
  toolbarBtn: {
    flexGrow: 1,
    minWidth: 96,
  },
  submitBtn: {
    flexGrow: 1.4,
    minWidth: 120,
  },
  previewFrame: {
    borderRadius: theme.radii.md,
    borderWidth: 1.5,
    borderColor: theme.colors.guideLine,
    overflow: 'hidden',
    backgroundColor: theme.colors.canvasPaper,
  },
});
