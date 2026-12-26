import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';

/**
 * Shared child-friendly button with large tap targets and clear states.
 * Supports variants: 'primary', 'secondary', 'outline', 'ghost', 'success', 'danger'.
 */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = true,
  size = 'md',
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
}) {
  const isDisabled = disabled || loading;

  const variantStyles = {
    primary: {
      container: styles.primaryContainer,
      pressed: styles.primaryPressed,
      text: styles.primaryText,
      spinner: theme.colors.textOnPrimary,
    },
    secondary: {
      container: styles.secondaryContainer,
      pressed: styles.secondaryPressed,
      text: styles.secondaryText,
      spinner: theme.colors.textOnPrimary,
    },
    success: {
      container: styles.successContainer,
      pressed: styles.successPressed,
      text: styles.primaryText,
      spinner: theme.colors.textOnPrimary,
    },
    outline: {
      container: styles.outlineContainer,
      pressed: styles.outlinePressed,
      text: styles.outlineText,
      spinner: theme.colors.primary,
    },
    ghost: {
      container: styles.ghostContainer,
      pressed: styles.ghostPressed,
      text: styles.ghostText,
      spinner: theme.colors.primary,
    },
    danger: {
      container: styles.dangerContainer,
      pressed: styles.dangerPressed,
      text: styles.dangerText,
      spinner: theme.colors.error,
    },
  }[variant] || {
    container: styles.primaryContainer,
    pressed: styles.primaryPressed,
    text: styles.primaryText,
    spinner: theme.colors.textOnPrimary,
  };

  const sizeStyle =
    size === 'sm' ? styles.sizeSm : size === 'lg' ? styles.sizeLg : styles.sizeMd;

  const iconColor = isDisabled ? theme.colors.disabledText : variantStyles.text.color;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        sizeStyle,
        fullWidth && styles.fullWidth,
        variantStyles.container,
        pressed && !isDisabled && variantStyles.pressed,
        isDisabled && styles.disabledContainer,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.spinner} size="small" />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 18 : 22}
              color={iconColor}
              style={styles.iconLeft}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              size === 'sm' && styles.textSm,
              variantStyles.text,
              isDisabled && styles.disabledText,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 18 : 22}
              color={iconColor}
              style={styles.iconRight}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    minHeight: theme.touchTargets.button,
  },
  fullWidth: {
    width: '100%',
  },
  sizeSm: {
    minHeight: theme.touchTargets.min,
    paddingHorizontal: theme.spacing.base,
    borderRadius: theme.radii.md,
  },
  sizeMd: {
    minHeight: theme.touchTargets.button,
  },
  sizeLg: {
    minHeight: theme.touchTargets.large,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: theme.fontSizes.md,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  textSm: {
    fontSize: theme.fontSizes.sm,
  },
  iconLeft: {
    marginRight: theme.spacing.sm,
  },
  iconRight: {
    marginLeft: theme.spacing.sm,
  },
  primaryContainer: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.button,
  },
  primaryPressed: {
    backgroundColor: theme.colors.primaryDark,
    transform: [{ scale: 0.99 }],
  },
  primaryText: {
    color: theme.colors.textOnPrimary,
  },
  secondaryContainer: {
    backgroundColor: theme.colors.secondary,
    ...theme.shadows.soft,
  },
  secondaryPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  secondaryText: {
    color: theme.colors.textOnPrimary,
  },
  successContainer: {
    backgroundColor: theme.colors.success,
    ...theme.shadows.soft,
  },
  successPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  outlineContainer: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  outlinePressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  outlineText: {
    color: theme.colors.primary,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
    minHeight: theme.touchTargets.min,
  },
  ghostPressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  ghostText: {
    color: theme.colors.primaryDark,
  },
  dangerContainer: {
    backgroundColor: theme.colors.errorSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  dangerPressed: {
    opacity: 0.85,
  },
  dangerText: {
    color: theme.colors.error,
  },
  disabledContainer: {
    backgroundColor: theme.colors.borderLight,
    borderColor: theme.colors.borderLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  disabledText: {
    color: theme.colors.disabledText,
  },
});
