import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  getDifficultyMeta,
  getPracticeInstruction,
  LOWERCASE_LETTERS,
  NUMBERS,
  SHORT_WORDS,
  UPPERCASE_LETTERS,
} from '../data/letterTemplates';
import theme from '../theme/theme';

/**
 * Practice Setup screen (Prompt 10).
 * Simple, large, easy-to-tap choices for picking a letter (uppercase or lowercase),
 * number, or short word, selecting an age-appropriate difficulty level,
 * and previewing a short friendly instruction before starting.
 */
export default function PracticeSetupScreen({ navigation }) {
  const [category, setCategory] = useState('letters');
  const [letterCase, setLetterCase] = useState('uppercase');
  const [difficulty, setDifficulty] = useState('starter');
  const [selectedTarget, setSelectedTarget] = useState('A');

  const itemChoices = useMemo(() => {
    if (category === 'numbers') return NUMBERS;
    if (category === 'words') return SHORT_WORDS[difficulty] || SHORT_WORDS.starter;
    return letterCase === 'uppercase' ? UPPERCASE_LETTERS : LOWERCASE_LETTERS;
  }, [category, letterCase, difficulty]);

  // Keep selectedTarget valid whenever the user switches category/case/difficulty
  const activeTarget = itemChoices.includes(selectedTarget)
    ? selectedTarget
    : itemChoices[0];

  const difficultyMeta = getDifficultyMeta(difficulty);
  const instruction = getPracticeInstruction({
    target: activeTarget,
    category,
    difficulty,
  });

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (nextCategory === 'numbers') {
      setSelectedTarget(NUMBERS[0]);
    } else if (nextCategory === 'words') {
      const words = SHORT_WORDS[difficulty] || SHORT_WORDS.starter;
      setSelectedTarget(words[0]);
    } else {
      setSelectedTarget(letterCase === 'uppercase' ? 'A' : 'a');
    }
  };

  const handleCaseChange = (nextCase) => {
    setLetterCase(nextCase);
    if (category === 'letters') {
      setSelectedTarget(
        nextCase === 'uppercase'
          ? activeTarget.toUpperCase()
          : activeTarget.toLowerCase()
      );
    }
  };

  const handleDifficultyChange = (nextDifficulty) => {
    setDifficulty(nextDifficulty);
    if (category === 'words') {
      const words = SHORT_WORDS[nextDifficulty] || SHORT_WORDS.starter;
      setSelectedTarget(words[0]);
    }
  };

  const handleBegin = () => {
    navigation.navigate('PracticeCanvas', {
      target: activeTarget,
      category,
      letterCase,
      difficulty,
      instruction,
    });
  };

  return (
    <ScreenContainer>
      {/* Step 1: Choose category */}
      <Text style={styles.sectionTitle}>1. What would you like to practise?</Text>
      <View style={styles.categoryRow}>
        {CATEGORIES.map((item) => {
          const selected = category === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleCategoryChange(item.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.categoryChip,
                selected && styles.categoryChipSelected,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={selected ? '#FFFFFF' : theme.colors.primaryDark}
              />
              <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Case toggle (only for letters) */}
      {category === 'letters' ? (
        <View style={styles.caseToggleRow}>
          <Pressable
            onPress={() => handleCaseChange('uppercase')}
            accessibilityRole="button"
            accessibilityState={{ selected: letterCase === 'uppercase' }}
            style={[
              styles.caseButton,
              letterCase === 'uppercase' && styles.caseButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.caseText,
                letterCase === 'uppercase' && styles.caseTextSelected,
              ]}
            >
              Uppercase (ABC)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleCaseChange('lowercase')}
            accessibilityRole="button"
            accessibilityState={{ selected: letterCase === 'lowercase' }}
            style={[
              styles.caseButton,
              letterCase === 'lowercase' && styles.caseButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.caseText,
                letterCase === 'lowercase' && styles.caseTextSelected,
              ]}
            >
              Lowercase (abc)
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Step 2: Difficulty level */}
      <Text style={styles.sectionTitle}>2. Pick your level</Text>
      <View style={styles.difficultyRow}>
        {DIFFICULTY_LEVELS.map((level) => {
          const selected = difficulty === level.id;
          return (
            <Pressable
              key={level.id}
              onPress={() => handleDifficultyChange(level.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.difficultyCard,
                selected && {
                  borderColor: level.color,
                  backgroundColor: level.softColor,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.difficultyHeader}>
                <Ionicons name={level.icon} size={22} color={level.color} />
                <Text style={[styles.difficultyLabel, selected && { color: level.color }]}>
                  {level.label}
                </Text>
              </View>
              <Text style={styles.difficultyAge}>{level.ageLabel}</Text>
              <Text style={styles.difficultyDesc}>{level.description}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Step 3: Tap a letter, number, or word */}
      <Text style={styles.sectionTitle}>
        3. Choose a {category === 'numbers' ? 'number' : category === 'words' ? 'short word' : 'letter'}
      </Text>
      <View style={styles.choiceGrid}>
        {itemChoices.map((choice) => {
          const selected = activeTarget === choice;
          const isWord = category === 'words';
          return (
            <Pressable
              key={choice}
              onPress={() => setSelectedTarget(choice)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${choice}`}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.choiceTile,
                isWord && styles.choiceTileWord,
                selected && styles.choiceTileSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.choiceText,
                  isWord && styles.choiceTextWord,
                  selected && styles.choiceTextSelected,
                ]}
              >
                {choice}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Friendly instruction preview card */}
      <View style={styles.previewCard}>
        <View style={styles.previewBadge}>
          <Text style={styles.previewTarget}>{activeTarget}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.previewTitle}>
            Ready for “{activeTarget}” ({difficultyMeta.label})
          </Text>
          <Text style={styles.previewInstruction}>{instruction}</Text>
        </View>
      </View>

      <AppButton
        title={`Start Writing “${activeTarget}”`}
        icon="pencil-outline"
        size="lg"
        onPress={handleBegin}
        accessibilityHint="Opens the interactive writing canvas"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    flexWrap: 'wrap',
  },
  categoryChip: {
    flex: 1,
    minWidth: 110,
    minHeight: theme.touchTargets.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    paddingHorizontal: theme.spacing.md,
    ...theme.shadows.soft,
  },
  categoryChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    color: theme.colors.text,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  caseToggleRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.radii.md,
    padding: 4,
    gap: 4,
    marginBottom: theme.spacing.base,
  },
  caseButton: {
    flex: 1,
    minHeight: theme.touchTargets.min,
    borderRadius: theme.radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caseButtonSelected: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.soft,
  },
  caseText: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  caseTextSelected: {
    color: theme.colors.primaryDark,
    fontWeight: '800',
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
    flexWrap: 'wrap',
  },
  difficultyCard: {
    flex: 1,
    minWidth: 145,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.md,
    ...theme.shadows.soft,
  },
  difficultyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs + 2,
    marginBottom: 2,
  },
  difficultyLabel: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.text,
  },
  difficultyAge: {
    fontSize: theme.fontSizes.xs,
    fontWeight: '700',
    color: theme.colors.textMuted,
    marginBottom: 4,
  },
  difficultyDesc: {
    fontSize: theme.fontSizes.xs,
    lineHeight: 17,
    color: theme.colors.textSecondary,
  },
  choiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  choiceTile: {
    width: 56,
    height: 56,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.soft,
  },
  choiceTileWord: {
    width: 'auto',
    minWidth: 86,
    paddingHorizontal: theme.spacing.base,
  },
  choiceTileSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryDark,
  },
  choiceText: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.text,
  },
  choiceTextWord: {
    fontSize: theme.fontSizes.md + 1,
  },
  choiceTextSelected: {
    color: '#FFFFFF',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.base,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.base,
    marginBottom: theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.primarySoft,
    ...theme.shadows.soft,
  },
  previewBadge: {
    minWidth: 64,
    height: 64,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.lg,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTarget: {
    fontSize: theme.fontSizes.xl,
    fontWeight: '800',
    color: theme.colors.primaryDark,
  },
  previewTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  previewInstruction: {
    fontSize: theme.fontSizes.sm,
    lineHeight: 20,
    color: theme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
