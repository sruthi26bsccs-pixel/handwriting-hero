import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { usePractice } from '../context/PracticeContext';
import { isSameLocalDay } from '../utils/practiceLog';
import theme from '../theme/theme';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'letters', label: 'Letters' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'words', label: 'Words' },
];

function formatDateHeading(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Earlier practice';

  const now = new Date();
  if (isSameLocalDay(isoString, now)) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameLocalDay(isoString, yesterday)) return 'Yesterday';

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function getAttemptBadge(item) {
  const formStatus = item.analysis?.formation?.status;
  const spaceStatus = item.analysis?.spacing?.status;
  if (formStatus === 'good' || spaceStatus === 'balanced') {
    return {
      label: 'Looking great',
      bg: theme.colors.successSoft,
      color: theme.colors.success,
    };
  }
  if (
    formStatus === 'needs_practice' ||
    spaceStatus === 'too_tight' ||
    spaceStatus === 'too_wide' ||
    spaceStatus === 'inconsistent'
  ) {
    return {
      label: 'Keep practising',
      bg: theme.colors.accentSoft,
      color: theme.colors.warning,
    };
  }
  return {
    label: 'Saved',
    bg: theme.colors.surfaceAlt,
    color: theme.colors.textSecondary,
  };
}

/**
 * Practice History Screen (Prompt 20)
 * Shows saved attempts grouped by date with activity filters (All, Letters,
 * Numbers, Words). Tapping any row opens AttemptDetail to inspect the writing
 * sample, analysis results, and gentle feedback.
 */
export default function PracticeHistoryScreen({ navigation }) {
  const { attempts } = usePractice();
  const [filter, setFilter] = useState('all');

  const filteredAttempts = useMemo(() => {
    if (filter === 'all') return attempts;
    return attempts.filter((item) => {
      if (item.category) return item.category === filter;
      const target = item.target || '';
      if (filter === 'words') return target.length > 1;
      if (filter === 'numbers') return /^\d$/.test(target);
      return target.length === 1 && !/^\d$/.test(target);
    });
  }, [attempts, filter]);

  const groupedByDate = useMemo(() => {
    const groups = [];
    const indexByKey = new Map();

    for (const item of filteredAttempts) {
      const label = formatDateHeading(item.createdAt);
      if (!indexByKey.has(label)) {
        indexByKey.set(label, groups.length);
        groups.push({ label, items: [] });
      }
      groups[indexByKey.get(label)].items.push(item);
    }

    return groups;
  }, [filteredAttempts]);

  if (attempts.length === 0) {
    return (
      <ScreenContainer centered maxWidth={theme.layout.maxFormWidth}>
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="time-outline" size={34} color={theme.colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No practice history yet</Text>
          <Text style={styles.emptyText}>
            When you finish a letter, number, or word practice, your writing sample and gentle feedback will appear here by date.
          </Text>
          <AppButton
            title="Start Practice"
            icon="pencil-outline"
            onPress={() => navigation.navigate('PracticeSetup')}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Activity filter chips */}
      <View style={styles.filterRow}>
        {FILTERS.map((item) => {
          const selected = filter === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setFilter(item.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Filter by ${item.label}`}
              style={({ pressed }) => [
                styles.filterChip,
                selected && styles.filterChipSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selected && styles.filterChipTextSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {groupedByDate.length === 0 ? (
        <View style={styles.emptyFilterCard}>
          <Ionicons name="search-outline" size={28} color={theme.colors.textMuted} />
          <Text style={styles.emptyFilterTitle}>No {filter} saved yet</Text>
          <Text style={styles.emptyFilterText}>
            Try another filter above or start a new {filter === 'all' ? 'practice' : filter.slice(0, -1)} session!
          </Text>
          <AppButton
            title="Show All Practice"
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={() => setFilter('all')}
          />
        </View>
      ) : (
        groupedByDate.map((group) => (
          <View key={group.label} style={styles.groupSection}>
            <Text style={styles.dateHeading} accessibilityRole="header">
              {group.label}
            </Text>
            {group.items.map((item) => {
              const badge = getAttemptBadge(item);
              const timeLabel = new Date(item.createdAt).toLocaleTimeString(undefined, {
                hour: 'numeric',
                minute: '2-digit',
              });
              return (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('AttemptDetail', { attempt: item })}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.target} from ${group.label} at ${timeLabel}`}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <View style={styles.targetChip}>
                    <Text style={styles.targetChipText}>{item.target}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.rowTitle}>
                      {item.mode === 'tracing' ? 'Guided Tracing' : 'Write Alone'} • {item.difficulty}
                    </Text>
                    <Text style={styles.rowMeta}>
                      {timeLabel}
                      {item.category ? ` • ${item.category}` : ''}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
                </Pressable>
              );
            })}
          </View>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  filterChip: {
    minHeight: theme.touchTargets.min - 4,
    paddingHorizontal: theme.spacing.base,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.soft,
  },
  filterChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  groupSection: {
    marginBottom: theme.spacing.lg,
  },
  dateHeading: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    minHeight: theme.touchTargets.large,
    ...theme.shadows.soft,
  },
  targetChip: {
    minWidth: 48,
    height: 48,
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
  rowTitle: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '700',
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  rowMeta: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  badge: {
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: theme.radii.pill,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.card,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.base,
  },
  emptyTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: theme.fontSizes.md,
    lineHeight: 22,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  emptyFilterCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.sm,
    ...theme.shadows.soft,
  },
  emptyFilterTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
  },
  emptyFilterText: {
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  pressed: {
    opacity: 0.88,
  },
});
