import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { usePractice } from '../context/PracticeContext';
import theme from '../theme/theme';

/**
 * Progress & Practice History Screen
 * Shows simple, easy-to-read charts for practice volume and formation scores
 * over time, practised letters, and tappable history items opening AttemptDetail.
 */
export default function ProgressScreen({ navigation }) {
  const { attempts, todayCount } = usePractice();

  const stats = useMemo(() => {
    const uniqueTargets = Array.from(new Set(attempts.map((a) => a.target)));
    const scoredFormation = attempts
      .filter((a) => typeof a.analysis?.formation?.score === 'number')
      .slice(0, 8)
      .reverse();

    const avgFormation =
      scoredFormation.length > 0
        ? Math.round(
            scoredFormation.reduce((s, a) => s + a.analysis.formation.score, 0) /
              scoredFormation.length
          )
        : null;

    // Last 7 days bar data
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
      const count = attempts.filter((a) => {
        const ad = new Date(a.createdAt);
        return (
          ad.getFullYear() === d.getFullYear() &&
          ad.getMonth() === d.getMonth() &&
          ad.getDate() === d.getDate()
        );
      }).length;
      days.push({ key: d.toDateString(), label, count });
    }
    const maxDay = Math.max(1, ...days.map((d) => d.count));

    return {
      uniqueTargets,
      scoredFormation,
      avgFormation,
      days,
      maxDay,
    };
  }, [attempts]);

  return (
    <ScreenContainer>
      {/* Top summary cards */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{attempts.length}</Text>
          <Text style={styles.summaryLabel}>Total tries</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{todayCount}</Text>
          <Text style={styles.summaryLabel}>Today</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            {stats.avgFormation !== null ? `${stats.avgFormation}%` : '—'}
          </Text>
          <Text style={styles.summaryLabel}>Avg shape</Text>
        </View>
      </View>

      {/* Weekly practice bar chart */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Practice this week</Text>
        <View style={styles.barChart}>
          {stats.days.map((day) => {
            const barHeight = day.count === 0 ? 6 : Math.max(16, Math.round((day.count / stats.maxDay) * 86));
            return (
              <View key={day.key} style={styles.barCol}>
                <Text style={styles.barCount}>{day.count > 0 ? day.count : ''}</Text>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: day.count > 0 ? theme.colors.primary : theme.colors.surfaceAlt,
                    },
                  ]}
                />
                <Text style={styles.barLabel}>{day.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Recent formation trend */}
      {stats.scoredFormation.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent letter formation checks</Text>
          <View style={styles.trendRow}>
            {stats.scoredFormation.map((item) => {
              const score = item.analysis.formation.score;
              const barColor =
                score >= 72 ? theme.colors.success : theme.colors.accent;
              return (
                <View key={`trend-${item.id}`} style={styles.trendCol}>
                  <Text style={styles.trendScore}>{score}</Text>
                  <View style={styles.trendTrack}>
                    <View
                      style={[
                        styles.trendFill,
                        { height: `${Math.max(12, score)}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                  <Text style={styles.trendLabel}>{item.target}</Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Practised letters */}
      {stats.uniqueTargets.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Letters & words practised</Text>
          <View style={styles.chipsRow}>
            {stats.uniqueTargets.map((t) => (
              <View key={`practised-${t}`} style={styles.chip}>
                <Text style={styles.chipText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* History list or empty state */}
      {attempts.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="trending-up-outline" size={32} color={theme.colors.secondary} />
          </View>
          <Text style={styles.emptyTitle}>No practice history yet</Text>
          <Text style={styles.emptyText}>
            Complete your first tracing or free-write try to see your chart, stars, and saved writing samples here!
          </Text>
          <AppButton
            title="Start Practice"
            icon="pencil-outline"
            onPress={() => navigation.navigate('PracticeSetup')}
          />
        </View>
      ) : (
        <>
          <View style={styles.historyHeaderRow}>
            <Text style={styles.sectionTitle}>Recent practice</Text>
            <Pressable
              onPress={() => navigation.navigate('PracticeHistory')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="View all practice history by date"
            >
              <Text style={styles.seeAllLink}>See all ({attempts.length})</Text>
            </Pressable>
          </View>
          {attempts.slice(0, 8).map((item) => {
            const formStatus = item.analysis?.formation?.status;
            const spaceStatus = item.analysis?.spacing?.status;
            const highlight =
              formStatus === 'good' || spaceStatus === 'balanced'
                ? 'Looking great'
                : formStatus === 'needs_practice' || spaceStatus === 'too_tight' || spaceStatus === 'too_wide'
                ? 'Keep practising'
                : 'Saved';
            return (
              <Pressable
                key={item.id}
                onPress={() => navigation.navigate('AttemptDetail', { attempt: item })}
                accessibilityRole="button"
                accessibilityLabel={`Open attempt for ${item.target}`}
                style={({ pressed }) => [styles.historyRow, pressed && styles.pressed]}
              >
                <View style={styles.targetChip}>
                  <Text style={styles.targetChipText}>{item.target}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.historyTitle}>
                    {item.mode === 'tracing' ? 'Guided Tracing' : 'Write Alone'} • {item.difficulty}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
                </View>
                <Text style={styles.historyBadge}>{highlight}</Text>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
              </Pressable>
            );
          })}
        </>
      )}

      {/* Guidance disclaimer */}
      <View style={styles.disclaimerBox}>
        <Ionicons name="information-circle-outline" size={18} color={theme.colors.textMuted} />
        <Text style={styles.disclaimerText}>
          Scores and charts are gentle guidance to support handwriting practice — not a diagnosis or a measure of a child’s overall ability.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summaryRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.base,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  summaryValue: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  summaryLabel: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.base,
    ...theme.shadows.soft,
  },
  cardTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 122,
    paddingTop: 12,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barCount: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.primaryDark,
    marginBottom: 4,
    height: 14,
  },
  bar: {
    width: '62%',
    maxWidth: 28,
    borderRadius: 6,
  },
  barLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    marginTop: 6,
    fontWeight: '600',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.spacing.sm,
  },
  trendCol: {
    flex: 1,
    alignItems: 'center',
  },
  trendScore: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  trendTrack: {
    width: 20,
    height: 70,
    borderRadius: 10,
    backgroundColor: theme.colors.surfaceAlt,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  trendFill: {
    width: '100%',
    borderRadius: 10,
  },
  trendLabel: {
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: '800',
    color: theme.colors.text,
    marginTop: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    minWidth: 42,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
  },
  chipText: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  emptyCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.card,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.base,
  },
  emptyTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  emptyText: {
    fontSize: theme.fontSizes.md,
    lineHeight: 22,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
  },
  seeAllLink: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.soft,
  },
  targetChip: {
    minWidth: 46,
    height: 46,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetChipText: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  historyTitle: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '700',
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  historyMeta: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  historyBadge: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  pressed: {
    opacity: 0.88,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.base,
    padding: theme.spacing.md,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surfaceAlt,
  },
  disclaimerText: {
    flex: 1,
    fontSize: theme.fontSizes.xs,
    lineHeight: 17,
    color: theme.colors.textMuted,
  },
});
