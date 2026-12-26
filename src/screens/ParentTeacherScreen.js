import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { usePractice } from '../context/PracticeContext';
import theme from '../theme/theme';

/**
 * Parent / Teacher Overview Screen
 * Constructive summary of the signed-in child's own records ONLY,
 * areas needing gentle support, suggested worksheets, device notes, and Logout.
 */
export default function ParentTeacherScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { attempts, todayCount, worksheets } = usePractice();

  const insights = useMemo(() => {
    const needsFormation = new Set();
    const needsSpacing = new Set();
    let pressureSupported = false;

    for (const attempt of attempts) {
      if (attempt.analysis?.formation?.status === 'needs_practice') {
        needsFormation.add(attempt.target);
      }
      const sp = attempt.analysis?.spacing?.status;
      if (sp === 'too_tight' || sp === 'too_wide' || sp === 'inconsistent') {
        needsSpacing.add(attempt.target);
      }
      if (attempt.analysis?.pressure?.supported) {
        pressureSupported = true;
      }
    }

    return {
      needsFormation: Array.from(needsFormation),
      needsSpacing: Array.from(needsSpacing),
      pressureSupported,
    };
  }, [attempts]);

  return (
    <ScreenContainer>
      <View style={styles.profileCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark-outline" size={26} color={theme.colors.primaryDark} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.profileTitle}>{user?.childName || 'Child'}’s Summary</Text>
          <Text style={styles.profileMeta}>{user?.email || 'Local prototype profile'}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{attempts.length}</Text>
          <Text style={styles.statLbl}>Total saved</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{todayCount}</Text>
          <Text style={styles.statLbl}>Today</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{worksheets.length}</Text>
          <Text style={styles.statLbl}>Worksheets</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Areas to support gently</Text>
        {insights.needsFormation.length === 0 && insights.needsSpacing.length === 0 ? (
          <Text style={styles.bodyText}>
            No specific trouble spots flagged yet. Continue calm daily tracing and short words to gather helpful insights.
          </Text>
        ) : (
          <>
            {insights.needsFormation.length > 0 ? (
              <Text style={styles.bodyText}>
                • Letter formation tracing: {insights.needsFormation.join(', ')}
              </Text>
            ) : null}
            {insights.needsSpacing.length > 0 ? (
              <Text style={styles.bodyText}>
                • Spacing between letters: {insights.needsSpacing.join(', ')}
              </Text>
            ) : null}
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Suggested worksheets</Text>
        {worksheets.map((ws) => (
          <Text key={`pt-${ws.id}`} style={styles.bodyText}>
            • <Text style={styles.bold}>{ws.title}</Text> ({ws.focus}) — {ws.reason}
          </Text>
        ))}
        <AppButton
          title="Open Worksheets"
          icon="document-text-outline"
          variant="outline"
          size="sm"
          onPress={() => navigation.navigate('Worksheets')}
          style={styles.mtMd}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Device & privacy notes</Text>
        <Text style={styles.bodyText}>
          • Pressure sensing:{' '}
          {insights.pressureSupported
            ? 'Detected on at least one saved attempt.'
            : 'Not detected yet on this device (unsupported inputs never invent pressure scores).'}
        </Text>
        <Text style={styles.bodyText}>
          • Child privacy: Only {user?.childName || 'this child'}’s own local records are shown here. Separate profiles are stored under separate device keys.
        </Text>
        <Text style={styles.bodyText}>
          • Prototype notice: Accounts stay on-device and are not secure production authentication. Guidance scores are educational support, not a diagnosis.
        </Text>
      </View>

      <AppButton
        title="View Practice History"
        icon="time-outline"
        onPress={() => navigation.navigate('PracticeHistory')}
        style={styles.mbSm}
      />
      <AppButton
        title="Log Out of Profile"
        icon="log-out-outline"
        variant="danger"
        onPress={logout}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700', color: theme.colors.text },
  mtMd: { marginTop: theme.spacing.md },
  mbSm: { marginBottom: theme.spacing.sm },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.base,
    ...theme.shadows.card,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.text,
  },
  profileMeta: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.base,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  statVal: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  statLbl: {
    fontSize: theme.fontSizes.xs,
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
    marginBottom: theme.spacing.sm,
  },
  bodyText: {
    fontSize: theme.fontSizes.sm,
    lineHeight: 21,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
});
