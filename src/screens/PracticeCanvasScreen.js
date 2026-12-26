import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import WritingCanvas from '../components/WritingCanvas';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import {
  getDifficultyMeta,
  getPracticeInstruction,
} from '../data/letterTemplates';
import { buildAttemptCapture } from '../utils/strokeUtils';
import { analyzeAttempt } from '../analysis/analyzeAttempt';
import theme from '../theme/theme';

/**
 * Practice Canvas Screen
 * Captures strokes & real device pressure (when supported), runs formation,
 * spacing, and pressure analyses, persists the attempt per child, and opens
 * the gentle FeedbackScreen.
 */
export default function PracticeCanvasScreen({ navigation, route }) {
  const { user } = useAuth();
  const { recordAttempt } = usePractice();

  const params = route?.params || {};
  const target = params.target || 'A';
  const category = params.category || (target.length > 1 ? 'words' : /^\d$/.test(target) ? 'numbers' : 'letters');
  const difficulty = params.difficulty || 'starter';
  const worksheetQueue = Array.isArray(params.worksheetQueue) ? params.worksheetQueue : [];
  const difficultyMeta = getDifficultyMeta(difficulty);
  const instruction =
    params.instruction ||
    getPracticeInstruction({ target, category, difficulty });

  const [showGhostLetter, setShowGhostLetter] = useState(
    typeof params.initialShowGhost === 'boolean'
      ? params.initialShowGhost
      : difficultyMeta.defaultShowGuide
  );
  const [showGuideArrows, setShowGuideArrows] = useState(
    typeof params.initialShowArrows === 'boolean'
      ? params.initialShowArrows
      : difficultyMeta.defaultShowArrows
  );
  const [isDrawing, setIsDrawing] = useState(false);
  const [inputInfo, setInputInfo] = useState({
    pointerType: null,
    pressureDetected: false,
    lastPressure: null,
  });
  const [submitting, setSubmitting] = useState(false);

  const mode = showGhostLetter ? 'tracing' : 'independent';
  const isSingleChar = target.length === 1;

  const handleSubmit = async ({ strokes, canvasSize }) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const captured = buildAttemptCapture({
        childId: user?.id,
        target,
        category,
        difficulty,
        mode,
        guidesShown: showGhostLetter || showGuideArrows,
        strokes,
        canvasSize,
      });

      const { analysis, feedback } = analyzeAttempt(captured);
      const fullAttempt = {
        ...captured,
        analysis,
        feedback,
      };

      const savedOk = await recordAttempt(fullAttempt);
      navigation.replace('Feedback', {
        attempt: fullAttempt,
        worksheetQueue,
        saveFailed: !savedOk,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scrollEnabled={!isDrawing}>
      <View style={styles.headerCard}>
        <View style={styles.targetPill}>
          <Text style={styles.targetPillText}>{target}</Text>
        </View>
        <View style={styles.flex}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {mode === 'tracing' ? 'Trace' : 'Write'} “{target}”
            </Text>
            <View
              style={[
                styles.levelBadge,
                { backgroundColor: difficultyMeta.softColor },
              ]}
            >
              <Text style={[styles.levelBadgeText, { color: difficultyMeta.color }]}>
                {difficultyMeta.label}
              </Text>
            </View>
          </View>
          <Text style={styles.instruction}>{instruction}</Text>
          {worksheetQueue.length > 0 ? (
            <Text style={styles.queueNote}>
              Worksheet item • {worksheetQueue.length} more after this
            </Text>
          ) : null}
        </View>
      </View>

      {/* Trace vs Free Write controls */}
      <View style={styles.controlsRow}>
        <View style={styles.segmented}>
          <Pressable
            onPress={() => {
              setShowGhostLetter(true);
              setShowGuideArrows(true);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: showGhostLetter }}
            style={[styles.segmentBtn, showGhostLetter && styles.segmentActive]}
          >
            <Ionicons
              name="eye-outline"
              size={18}
              color={showGhostLetter ? theme.colors.primaryDark : theme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, showGhostLetter && styles.segmentTextActive]}>
              Trace Guide
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setShowGhostLetter(false);
              setShowGuideArrows(false);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: !showGhostLetter }}
            style={[styles.segmentBtn, !showGhostLetter && styles.segmentActive]}
          >
            <Ionicons
              name="sparkles-outline"
              size={18}
              color={!showGhostLetter ? theme.colors.primaryDark : theme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, !showGhostLetter && styles.segmentTextActive]}>
              Write Alone
            </Text>
          </Pressable>
        </View>

        {isSingleChar && showGhostLetter ? (
          <Pressable
            onPress={() => setShowGuideArrows((prev) => !prev)}
            accessibilityRole="button"
            accessibilityState={{ selected: showGuideArrows }}
            style={[styles.arrowChip, showGuideArrows && styles.arrowChipActive]}
          >
            <Ionicons
              name="navigate-circle-outline"
              size={18}
              color={showGuideArrows ? '#FFFFFF' : theme.colors.primaryDark}
            />
            <Text style={[styles.arrowChipText, showGuideArrows && styles.arrowChipTextActive]}>
              {showGuideArrows ? 'Arrows ON' : 'Arrows OFF'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Honest Device Input / Pressure indicator */}
      <View style={styles.deviceStrip}>
        <Ionicons
          name={inputInfo.pressureDetected ? 'checkmark-circle-outline' : 'finger-print-outline'}
          size={17}
          color={inputInfo.pressureDetected ? theme.colors.success : theme.colors.textMuted}
        />
        <Text style={styles.deviceStripText}>
          {inputInfo.pointerType === null
            ? 'Start writing — stylus pressure is analysed only if your device supports it.'
            : inputInfo.pressureDetected
            ? `Pressure detected (${inputInfo.pointerType}) • Current: ${inputInfo.lastPressure !== null ? Math.round(inputInfo.lastPressure * 100) + '%' : 'active'}`
            : `Input: ${inputInfo.pointerType} • Pressure unavailable on this device (practice continues normally)`}
        </Text>
      </View>

      {/* Interactive Writing Canvas */}
      <WritingCanvas
        key={target}
        target={target}
        showGhostLetter={showGhostLetter}
        showGuideArrows={showGuideArrows}
        onDrawingStateChange={setIsDrawing}
        onInputInfoChange={setInputInfo}
        onSubmit={handleSubmit}
        submitLabel={submitting ? 'Checking...' : 'Check Writing'}
      />

      <View style={styles.tipBox}>
        <Ionicons name="bulb-outline" size={18} color={theme.colors.accent} />
        <Text style={styles.tipText}>
          {showGhostLetter
            ? 'Trace calmly from the green dot. When ready, switch to “Write Alone” to practise independently!'
            : 'Writing independently! Tap “Trace Guide” anytime for a gentle peek.'}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.base,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.md,
    ...theme.shadows.soft,
  },
  targetPill: {
    minWidth: 60,
    height: 60,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.lg,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetPillText: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  title: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
  },
  levelBadge: {
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 2,
    borderRadius: theme.radii.pill,
  },
  levelBadgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
  },
  instruction: {
    fontSize: theme.fontSizes.sm,
    lineHeight: 20,
    color: theme.colors.textSecondary,
  },
  queueNote: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    color: theme.colors.lavender,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  segmented: {
    flex: 1,
    minWidth: 230,
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radii.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: theme.touchTargets.min - 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs + 2,
    borderRadius: theme.radii.sm,
    paddingHorizontal: theme.spacing.sm,
  },
  segmentActive: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.soft,
  },
  segmentText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  segmentTextActive: {
    color: theme.colors.primaryDark,
    fontWeight: '800',
  },
  arrowChip: {
    minHeight: theme.touchTargets.min - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  arrowChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  arrowChipText: {
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  arrowChipTextActive: {
    color: '#FFFFFF',
  },
  deviceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs + 2,
    backgroundColor: theme.colors.surfaceAlt,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.md,
  },
  deviceStripText: {
    flex: 1,
    fontSize: theme.fontSizes.xs,
    lineHeight: 17,
    color: theme.colors.textSecondary,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.accentSoft,
    padding: theme.spacing.md,
    borderRadius: theme.radii.md,
    marginTop: theme.spacing.base,
  },
  tipText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    lineHeight: 19,
    color: theme.colors.text,
  },
});
