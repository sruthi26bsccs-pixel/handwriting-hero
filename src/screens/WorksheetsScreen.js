import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { usePractice } from '../context/PracticeContext';
import theme from '../theme/theme';

/**
 * Personalised Worksheets Screen
 * Dynamically adapts worksheets based on the child's latest analysed attempts.
 * Supports starting a full worksheet queue or picking/repeating any single item.
 */
export default function WorksheetsScreen({ navigation }) {
  const { worksheets, attempts } = usePractice();

  const startWorksheet = (worksheet, startIndex = 0) => {
    const queue = worksheet.items.slice(startIndex).map((item) => ({
      ...item,
      difficulty: worksheet.difficulty,
      showGhostLetter: worksheet.showGhostLetter,
      showGuideArrows: worksheet.showGuideArrows,
    }));
    if (queue.length === 0) return;
    const [first, ...rest] = queue;
    navigation.navigate('PracticeCanvas', {
      target: first.target,
      category: first.category,
      letterCase: first.letterCase,
      difficulty: first.difficulty,
      initialShowGhost: first.showGhostLetter,
      initialShowArrows: first.showGuideArrows,
      worksheetQueue: rest,
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.introCard}>
        <Ionicons name="sparkles" size={22} color={theme.colors.accent} />
        <Text style={styles.introText}>
          {attempts.length === 0
            ? 'Here are gentle starter worksheets. As you practise, new sheets will match your exact needs!'
            : `Updated from your ${attempts.length} saved practice ${attempts.length === 1 ? 'try' : 'tries'} to focus on what helps you most.`}
        </Text>
      </View>

      {worksheets.map((ws) => (
        <View key={ws.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: ws.softColor }]}>
              <Ionicons name={ws.icon} size={24} color={ws.color} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.focusTag, { color: ws.color }]}>{ws.focus}</Text>
              <Text style={styles.title}>{ws.title}</Text>
            </View>
          </View>

          <Text style={styles.reason}>{ws.reason}</Text>

          <View style={styles.itemsRow}>
            {ws.items.map((item, idx) => (
              <Pressable
                key={`${ws.id}-${item.target}`}
                onPress={() => startWorksheet(ws, idx)}
                accessibilityRole="button"
                accessibilityLabel={`Practise ${item.target} from ${ws.title}`}
                style={({ pressed }) => [
                  styles.itemChip,
                  { borderColor: ws.softColor },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.itemChipText, { color: ws.color }]}>{item.target}</Text>
              </Pressable>
            ))}
          </View>

          <AppButton
            title={attempts.length > 0 ? 'Start / Repeat Worksheet' : 'Start Worksheet'}
            icon="play-outline"
            size="sm"
            onPress={() => startWorksheet(ws, 0)}
            style={{ backgroundColor: ws.color }}
          />
        </View>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm + 2,
    backgroundColor: theme.colors.accentSoft,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.lg,
  },
  introText: {
    flex: 1,
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 20,
    color: theme.colors.text,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.base,
    ...theme.shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusTag: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
  },
  reason: {
    fontSize: theme.fontSizes.sm,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  itemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.base,
  },
  itemChip: {
    minWidth: 48,
    height: 46,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemChipText: {
    fontSize: theme.fontSizes.md + 1,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
  },
});
