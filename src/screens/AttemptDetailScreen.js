import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { AttemptPreview } from '../components/WritingCanvas';
import { AnalysisCards } from './FeedbackScreen';
import theme from '../theme/theme';

/**
 * Attempt Detail Screen — opens any saved practice attempt from history
 * to review the original writing sample, analysis, and gentle feedback.
 */
export default function AttemptDetailScreen({ navigation, route }) {
  const attempt = route?.params?.attempt;

  if (!attempt) {
    return (
      <ScreenContainer centered>
        <Text style={styles.empty}>Attempt not found.</Text>
        <AppButton title="Go Back" variant="outline" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.headerCard}>
        <View style={styles.targetPill}>
          <Text style={styles.targetText}>{attempt.target}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.title}>
            {attempt.mode === 'tracing' ? 'Guided Tracing' : 'Independent Writing'}
          </Text>
          <Text style={styles.meta}>
            {new Date(attempt.createdAt).toLocaleString()} • Level: {attempt.difficulty}
          </Text>
        </View>
      </View>

      <View style={styles.previewCard}>
        <AttemptPreview
          strokes={attempt.strokes}
          canvasSize={attempt.canvasSize}
          height={190}
        />
      </View>

      {attempt.feedback ? (
        <View style={styles.feedbackSummary}>
          <Text style={styles.feedbackHeadline}>{attempt.feedback.headline}</Text>
          <Text style={styles.feedbackCopy}>{attempt.feedback.encouragement}</Text>
        </View>
      ) : null}

      <AnalysisCards attempt={attempt} />

      <AppButton
        title={`Practise “${attempt.target}” Again`}
        icon="refresh-outline"
        onPress={() =>
          navigation.navigate('PracticeCanvas', {
            target: attempt.target,
            category: attempt.category,
            difficulty: attempt.difficulty,
          })
        }
        style={styles.button}
      />
      <AppButton
        title="Back"
        variant="ghost"
        onPress={() => navigation.goBack()}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  empty: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.base,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.base,
    ...theme.shadows.soft,
  },
  targetPill: {
    minWidth: 54,
    height: 54,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetText: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  title: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
  },
  meta: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.textMuted,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  previewCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.base,
    ...theme.shadows.soft,
  },
  feedbackSummary: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.base,
  },
  feedbackHeadline: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  feedbackCopy: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  button: {
    marginBottom: theme.spacing.sm,
  },
});
