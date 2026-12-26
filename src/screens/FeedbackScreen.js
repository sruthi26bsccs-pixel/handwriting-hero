import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { AttemptPreview } from '../components/WritingCanvas';
import theme from '../theme/theme';

function statusBadge(status) {
  switch (status) {
    case 'good':
    case 'balanced':
    case 'comfortable':
      return { label: 'Looking great', bg: theme.colors.successSoft, color: theme.colors.success };
    case 'needs_practice':
    case 'too_tight':
    case 'too_wide':
    case 'inconsistent':
    case 'too_light':
    case 'too_heavy':
      return { label: 'Keep practising', bg: theme.colors.accentSoft, color: theme.colors.warning };
    case 'unsupported':
      return { label: 'Not supported on device', bg: theme.colors.surfaceAlt, color: theme.colors.textSecondary };
    case 'not_applicable':
      return { label: 'For words', bg: theme.colors.surfaceAlt, color: theme.colors.textSecondary };
    default:
      return { label: 'Need more strokes', bg: theme.colors.primarySoft, color: theme.colors.primaryDark };
  }
}

/**
 * Simple visual bar showing spacing gap sizes between consecutive letters.
 */
function SpacingVisualGuide({ gaps }) {
  if (!Array.isArray(gaps) || gaps.length === 0) return null;
  return (
    <View style={styles.spacingGuide}>
      <Text style={styles.spacingGuideTitle}>Visual gap check:</Text>
      <View style={styles.gapRow}>
        {gaps.map((gap) => {
          const color =
            gap.label === 'balanced'
              ? theme.colors.success
              : gap.label === 'word_space'
              ? theme.colors.primary
              : gap.label === 'tight'
              ? theme.colors.warning
              : theme.colors.lavender;
          const displayLabel =
            gap.label === 'balanced'
              ? 'just right'
              : gap.label === 'word_space'
              ? 'word space'
              : gap.label;
          return (
            <View key={`gap-${gap.index}`} style={styles.gapChip}>
              <View style={[styles.gapBar, { width: Math.max(18, Math.min(72, Math.round(gap.ratio * 70))), backgroundColor: color }]} />
              <Text style={styles.gapLabel}>
                Gap {gap.index + 1}: {displayLabel}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function AnalysisCards({ attempt }) {
  const formation = attempt?.analysis?.formation;
  const spacing = attempt?.analysis?.spacing;
  const pressure = attempt?.analysis?.pressure;

  const formBadge = statusBadge(formation?.status);
  const spaceBadge = statusBadge(spacing?.status);
  const pressBadge = statusBadge(pressure?.status);

  return (
    <View style={styles.analysisList}>
      {/* Letter Formation Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="shapes-outline" size={20} color={theme.colors.primaryDark} />
          </View>
          <Text style={styles.cardTitle}>Letter Formation</Text>
          <View style={[styles.badge, { backgroundColor: formBadge.bg }]}>
            <Text style={[styles.badgeText, { color: formBadge.color }]}>{formBadge.label}</Text>
          </View>
        </View>
        <Text style={styles.cardBody}>{formation?.summary || 'Formation check ready.'}</Text>
        {typeof formation?.score === 'number' && formation?.details ? (
          <View style={styles.miniMetrics}>
            <View style={styles.metricPill}>
              <Text style={styles.metricText}>Shape {formation.details.shapeScore}%</Text>
            </View>
            <View style={styles.metricPill}>
              <Text style={styles.metricText}>Direction {formation.details.directionScore}%</Text>
            </View>
            <View style={styles.metricPill}>
              <Text style={styles.metricText}>Coverage {formation.details.coveragePercent}%</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Spacing Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: theme.colors.secondarySoft }]}>
            <Ionicons name="resize-outline" size={20} color={theme.colors.secondary} />
          </View>
          <Text style={styles.cardTitle}>Letter Spacing</Text>
          <View style={[styles.badge, { backgroundColor: spaceBadge.bg }]}>
            <Text style={[styles.badgeText, { color: spaceBadge.color }]}>{spaceBadge.label}</Text>
          </View>
        </View>
        <Text style={styles.cardBody}>{spacing?.summary || 'Spacing check ready.'}</Text>
        <SpacingVisualGuide gaps={spacing?.gaps} />
      </View>

      {/* Writing Pressure Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: theme.colors.accentSoft }]}>
            <Ionicons name="hand-left-outline" size={20} color={theme.colors.warning} />
          </View>
          <Text style={styles.cardTitle}>Stylus Pressure</Text>
          <View style={[styles.badge, { backgroundColor: pressBadge.bg }]}>
            <Text style={[styles.badgeText, { color: pressBadge.color }]}>{pressBadge.label}</Text>
          </View>
        </View>
        <Text style={styles.cardBody}>{pressure?.summary || 'Pressure sensor not detected.'}</Text>
        {pressure?.supported && pressure?.details ? (
          <View style={styles.miniMetrics}>
            <View style={styles.metricPill}>
              <Text style={styles.metricText}>Avg {Math.round(pressure.details.avg * 100)}%</Text>
            </View>
            <View style={styles.metricPill}>
              <Text style={styles.metricText}>
                Range {Math.round(pressure.details.min * 100)}–{Math.round(pressure.details.max * 100)}%
              </Text>
            </View>
          </View>
        ) : pressure?.guidance ? (
          <Text style={styles.cardSubtle}>{pressure.guidance}</Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Gentle Feedback Screen
 * Combines letter formation, spacing, and stylus pressure results using warm,
 * encouraging child-friendly language.
 */
export default function FeedbackScreen({ navigation, route }) {
  const { attempt, worksheetQueue, saveFailed } = route?.params || {};
  const feedback = attempt?.feedback || {
    headline: 'Great practice!',
    tone: 'encouraging',
    wentWell: ['You gave it a wonderful try!'],
    nextSteps: [],
    encouragement: 'Every try helps your handwriting grow stronger.',
  };

  const hasNextInWorksheet = Array.isArray(worksheetQueue) && worksheetQueue.length > 0;

  const handleNextWorksheetItem = () => {
    const [nextItem, ...rest] = worksheetQueue;
    navigation.replace('PracticeCanvas', {
      target: nextItem.target,
      category: nextItem.category,
      letterCase: nextItem.letterCase,
      difficulty: nextItem.difficulty || attempt?.difficulty || 'starter',
      initialShowGhost: nextItem.showGhostLetter,
      initialShowArrows: nextItem.showGuideArrows,
      worksheetQueue: rest,
    });
  };

  const handleTryAgain = (independent = false) => {
    navigation.replace('PracticeCanvas', {
      target: attempt?.target || 'A',
      category: attempt?.category || 'letters',
      difficulty: attempt?.difficulty || 'starter',
      initialShowGhost: independent ? false : true,
      initialShowArrows: independent ? false : true,
      worksheetQueue: worksheetQueue || [],
    });
  };

  return (
    <ScreenContainer>
      {/* Encouraging Hero */}
      {saveFailed ? (
        <View style={styles.saveWarning} accessibilityLiveRegion="polite">
          <Ionicons name="cloud-offline-outline" size={18} color={theme.colors.warning} />
          <Text style={styles.saveWarningText}>
            Your feedback is ready below, though this attempt could not be saved to device storage.
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.heroCard,
          feedback.tone === 'celebrate' ? styles.heroCelebrate : styles.heroWarm,
        ]}
      >
        <View style={styles.heroIcon}>
          <Ionicons
            name={feedback.tone === 'celebrate' ? 'star' : 'sparkles'}
            size={28}
            color={feedback.tone === 'celebrate' ? theme.colors.accent : theme.colors.primary}
          />
        </View>
        <View style={styles.flex}>
          <Text style={styles.headline}>{feedback.headline}</Text>
          <Text style={styles.encouragement}>{feedback.encouragement}</Text>
        </View>
      </View>

      {/* Saved sample preview */}
      {attempt ? (
        <View style={styles.previewCard}>
          <Text style={styles.sectionLabel}>Your writing for “{attempt.target}”</Text>
          <AttemptPreview
            strokes={attempt.strokes}
            canvasSize={attempt.canvasSize}
            height={170}
          />
        </View>
      ) : null}

      {/* What went well */}
      <View style={[styles.feedbackCard, { backgroundColor: theme.colors.successSoft }]}>
        <View style={styles.feedbackTitleRow}>
          <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
          <Text style={[styles.feedbackTitle, { color: theme.colors.success }]}>
            What you did well
          </Text>
        </View>
        {feedback.wentWell.map((item, idx) => (
          <Text key={`well-${idx}`} style={styles.bulletText}>
            • {item}
          </Text>
        ))}
      </View>

      {/* 1-2 gentle things to try */}
      {feedback.nextSteps.length > 0 ? (
        <View style={[styles.feedbackCard, { backgroundColor: theme.colors.accentSoft }]}>
          <View style={styles.feedbackTitleRow}>
            <Ionicons name="bulb" size={20} color={theme.colors.warning} />
            <Text style={[styles.feedbackTitle, { color: theme.colors.warning }]}>
              One small thing to try next
            </Text>
          </View>
          {feedback.nextSteps.map((item, idx) => (
            <Text key={`step-${idx}`} style={styles.bulletText}>
              • {item}
            </Text>
          ))}
        </View>
      ) : null}

      {/* Detailed breakdown cards */}
      <Text style={styles.sectionHeading}>Practice check details</Text>
      <AnalysisCards attempt={attempt} />

      {/* Next actions */}
      <View style={styles.actions}>
        {hasNextInWorksheet ? (
          <AppButton
            title={`Next in Worksheet: “${worksheetQueue[0].target}”`}
            icon="arrow-forward-circle-outline"
            size="lg"
            onPress={handleNextWorksheetItem}
          />
        ) : null}
        <AppButton
          title={attempt?.mode === 'tracing' ? 'Try Without Guides' : 'Practise Again'}
          icon={attempt?.mode === 'tracing' ? 'sparkles-outline' : 'refresh-outline'}
          variant={hasNextInWorksheet ? 'outline' : 'primary'}
          onPress={() => handleTryAgain(attempt?.mode === 'tracing')}
        />
        <AppButton
          title="My Personalised Worksheets"
          icon="document-text-outline"
          variant="secondary"
          onPress={() => navigation.navigate('Worksheets')}
        />
        <AppButton
          title="Back to Dashboard"
          variant="ghost"
          onPress={() => navigation.popToTop()}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  saveWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warningSoft,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  saveWarningText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    lineHeight: 19,
    color: theme.colors.warning,
    fontWeight: '600',
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.base,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.base,
    ...theme.shadows.card,
  },
  heroCelebrate: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
  },
  heroWarm: {
    backgroundColor: theme.colors.surface,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.soft,
  },
  headline: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.text,
  },
  encouragement: {
    fontSize: theme.fontSizes.sm,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  previewCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.base,
    ...theme.shadows.soft,
  },
  sectionLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  feedbackCard: {
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.md,
  },
  feedbackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs + 2,
  },
  feedbackTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
  },
  bulletText: {
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 22,
    color: theme.colors.text,
    marginTop: 2,
  },
  sectionHeading: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  analysisList: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    ...theme.shadows.soft,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.text,
  },
  badge: {
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: theme.radii.pill,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
  },
  cardBody: {
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 21,
    color: theme.colors.textSecondary,
  },
  cardSubtle: {
    fontSize: theme.fontSizes.xs + 1,
    lineHeight: 18,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs + 2,
  },
  miniMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  metricPill: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radii.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
  },
  metricText: {
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  spacingGuide: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  spacingGuideTitle: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs + 2,
  },
  gapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  gapChip: {
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceAlt,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radii.sm,
  },
  gapBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 4,
  },
  gapLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  actions: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
});
