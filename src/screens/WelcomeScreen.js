import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import HandwritingIllustration from '../components/HandwritingIllustration';
import theme from '../theme/theme';

export default function WelcomeScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const illustrationWidth = isWide ? 340 : Math.min(width - 64, 290);
  const illustrationHeight = Math.round(illustrationWidth * 0.75);

  return (
    <ScreenContainer centered maxWidth={isWide ? 820 : theme.layout.maxFormWidth}>
      <View style={[styles.card, isWide && styles.cardWide]}>
        <View style={[styles.illustrationBox, isWide && styles.illustrationBoxWide]}>
          <HandwritingIllustration width={illustrationWidth} height={illustrationHeight} />
        </View>

        <View style={[styles.copyColumn, isWide && styles.copyColumnWide]}>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={16} color={theme.colors.accent} />
            <Text style={styles.badgeText}>Calm & encouraging practice</Text>
          </View>

          <Text style={[styles.title, isWide && styles.titleWide]}>Handwriting Hero</Text>
          <Text style={[styles.tagline, isWide && styles.taglineWide]}>
            Write better, one letter at a time
          </Text>
          <Text style={[styles.description, isWide && styles.descriptionWide]}>
            Trace friendly letters, practise with your finger or stylus, and celebrate every step on your tablet or phone.
          </Text>

          <View style={styles.buttonGroup}>
            <AppButton
              title="Get Started"
              icon="rocket-outline"
              size="lg"
              onPress={() => navigation.navigate('Register')}
              accessibilityHint="Opens the registration screen to create a child profile"
            />
            <AppButton
              title="Login"
              variant="outline"
              icon="log-in-outline"
              size="lg"
              onPress={() => navigation.navigate('Login')}
              accessibilityHint="Opens the login screen for an existing profile"
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.card,
  },
  cardWide: {
    flexDirection: 'row',
    padding: theme.spacing.xxxl,
    gap: theme.spacing.xxl,
  },
  illustrationBox: {
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationBoxWide: {
    flex: 1,
    marginBottom: 0,
  },
  copyColumn: {
    width: '100%',
    alignItems: 'center',
  },
  copyColumnWide: {
    flex: 1,
    alignItems: 'flex-start',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs + 2,
    backgroundColor: theme.colors.accentSoft,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.radii.pill,
    marginBottom: theme.spacing.base,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs + 1,
    fontWeight: '700',
    color: theme.colors.warning,
  },
  title: {
    fontSize: theme.fontSizes.hero,
    lineHeight: theme.lineHeights.hero,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  titleWide: {
    textAlign: 'left',
  },
  tagline: {
    fontSize: theme.fontSizes.lg,
    lineHeight: theme.lineHeights.lg,
    fontWeight: '600',
    color: theme.colors.primaryDark,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  taglineWide: {
    textAlign: 'left',
  },
  description: {
    fontSize: theme.fontSizes.sm + 1,
    lineHeight: 22,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  descriptionWide: {
    textAlign: 'left',
  },
  buttonGroup: {
    width: '100%',
    gap: theme.spacing.md,
  },
});
