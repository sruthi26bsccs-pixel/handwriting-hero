import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import DashboardIllustration from '../components/DashboardIllustration';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import { DAILY_PRACTICE_GOAL } from '../utils/practiceLog';
import theme from '../theme/theme';

/**
 * Child Dashboard
 * Welcomes the child by name, shows live daily goal progress, practised count,
 * suggested worksheet shortcut, main action tiles, and Parent/Teacher Area.
 */
export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { attempts, todayCount, worksheets } = usePractice();
  const { width } = useWindowDimensions();
  const isWide = width >= 680;

  const displayName = user?.childName || 'Friend';
  const progressRatio = Math.min(1, todayCount / DAILY_PRACTICE_GOAL);
  const goalReached = todayCount >= DAILY_PRACTICE_GOAL;
  const topWorksheet = worksheets[0];

  return (
    <ScreenContainer>
      {/* Welcome Hero Card */}
      <View style={[styles.heroCard, isWide && styles.heroCardWide]}>
        <View style={styles.heroTextCol}>
          <View style={styles.pill}>
            <Ionicons name="sunny-outline" size={16} color={theme.colors.accent} />
            <Text style={styles.pillText}>Ready to write?</Text>
          </View>
          <Text style={styles.greeting}>Hi, {displayName}!</Text>
          <Text style={styles.subGreeting}>
            Let’s practise a letter or word together — one calm stroke at a time.
          </Text>
        </View>
        <DashboardIllustration size={isWide ? 116 : 92} />
      </View>

      {/* Daily Practice Goal Card */}
      <View style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={styles.goalTitleRow}>
            <Ionicons
              name={goalReached ? 'trophy' : 'star'}
              size={22}
              color={goalReached ? theme.colors.success : theme.colors.accent}
            />
            <Text style={styles.goalTitle}>Today’s Practice Goal</Text>
          </View>
          <Text style={styles.goalCount}>
            {todayCount} / {DAILY_PRACTICE_GOAL}
          </Text>
        </View>

        <View
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: DAILY_PRACTICE_GOAL,
            now: Math.min(todayCount, DAILY_PRACTICE_GOAL),
          }}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(progressRatio * 100)}%`,
                backgroundColor: goalReached ? theme.colors.success : theme.colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.starsRow}>
          {Array.from({ length: DAILY_PRACTICE_GOAL }).map((_, idx) => {
            const earned = idx < todayCount;
            return (
              <Ionicons
                key={`goal-star-${idx}`}
                name={earned ? 'star' : 'star-outline'}
                size={24}
                color={earned ? theme.colors.accent : theme.colors.border}
              />
            );
          })}
          <Text style={styles.goalMessage}>
            {goalReached
              ? 'Awesome job — you reached today’s goal!'
              : `${DAILY_PRACTICE_GOAL - todayCount} more practice ${DAILY_PRACTICE_GOAL - todayCount === 1 ? 'try' : 'tries'} to earn all stars!`}
          </Text>
        </View>
      </View>

      {/* Main Action Tiles */}
      <View style={[styles.grid, isWide && styles.gridWide]}>
        <Pressable
          onPress={() => navigation.navigate('PracticeSetup')}
          accessibilityRole="button"
          accessibilityLabel="Start Practice"
          style={({ pressed }) => [
            styles.tile,
            styles.tilePrimary,
            isWide && styles.tileWide,
            pressed && styles.tilePressed,
          ]}
        >
          <View style={[styles.tileIconCircle, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
            <Ionicons name="pencil" size={28} color="#FFFFFF" />
          </View>
          <Text style={[styles.tileTitle, { color: '#FFFFFF' }]}>Start Practice</Text>
          <Text style={[styles.tileSubtitle, { color: '#DBEAFE' }]}>
            Trace letters, numbers & words with gentle feedback
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('Worksheets')}
          accessibilityRole="button"
          accessibilityLabel="My Worksheets"
          style={({ pressed }) => [
            styles.tile,
            styles.tileSurface,
            isWide && styles.tileHalf,
            pressed && styles.tilePressed,
          ]}
        >
          <View style={[styles.tileIconCircle, { backgroundColor: theme.colors.lavenderSoft }]}>
            <Ionicons name="document-text-outline" size={28} color={theme.colors.lavender} />
          </View>
          <Text style={styles.tileTitle}>My Worksheets</Text>
          <Text style={styles.tileSubtitle}>
            {topWorksheet ? `Next: ${topWorksheet.title}` : 'Guided sheets matched to you'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('Progress')}
          accessibilityRole="button"
          accessibilityLabel="My Progress"
          style={({ pressed }) => [
            styles.tile,
            styles.tileSurface,
            isWide && styles.tileHalf,
            pressed && styles.tilePressed,
          ]}
        >
          <View style={[styles.tileIconCircle, { backgroundColor: theme.colors.secondarySoft }]}>
            <Ionicons name="trending-up-outline" size={28} color={theme.colors.secondary} />
          </View>
          <Text style={styles.tileTitle}>My Progress</Text>
          <Text style={styles.tileSubtitle}>
            {attempts.length === 0
              ? 'Complete a try to see charts'
              : `${attempts.length} saved ${attempts.length === 1 ? 'attempt' : 'attempts'} & charts`}
          </Text>
        </Pressable>
      </View>

      {/* Parent / Teacher Area */}
      <Pressable
        onPress={() => navigation.navigate('ParentTeacher')}
        accessibilityRole="button"
        accessibilityLabel="Parent and Teacher Area"
        style={({ pressed }) => [styles.parentCard, pressed && styles.tilePressed]}
      >
        <View style={styles.parentIcon}>
          <Ionicons name="shield-checkmark-outline" size={22} color={theme.colors.primaryDark} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.parentTitle}>Parent / Teacher Area</Text>
          <Text style={styles.parentSubtitle}>
            History summary, support areas, privacy notes & sign out
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={theme.colors.textMuted} />
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heroCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  heroCardWide: {
    padding: theme.spacing.xxl,
  },
  heroTextCol: {
    flex: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.accentSoft,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radii.pill,
    marginBottom: theme.spacing.sm,
  },
  pillText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    color: theme.colors.warning,
  },
  greeting: {
    fontSize: theme.fontSizes.xxl,
    lineHeight: theme.lineHeights.xxl,
    fontWeight: '800',
    color: theme.colors.text,
  },
  subGreeting: {
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 21,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  goalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.soft,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  goalTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
  },
  goalCount: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  progressTrack: {
    height: 12,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.surfaceAlt,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.radii.pill,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    flexWrap: 'wrap',
  },
  goalMessage: {
    flex: 1,
    minWidth: 160,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  grid: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    borderRadius: theme.radii.xl,
    padding: theme.spacing.lg,
    minHeight: 132,
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  tileWide: {
    width: '100%',
  },
  tileHalf: {
    flex: 1,
    minWidth: 260,
  },
  tilePrimary: {
    backgroundColor: theme.colors.primary,
  },
  tileSurface: {
    backgroundColor: theme.colors.surface,
  },
  tilePressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  tileIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  tileTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 2,
  },
  tileSubtitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  parentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  parentIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
  },
  parentSubtitle: {
    fontSize: theme.fontSizes.xs + 1,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
