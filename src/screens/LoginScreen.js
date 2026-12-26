import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';
import theme from '../theme/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setFormError('');
    const result = validateLoginForm({ email, password });
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await login({ email, password });
      if (!response.ok) {
        if (response.field) {
          setErrors({ [response.field]: response.error });
        } else {
          setFormError(response.error || 'Could not log in right now. Please try again.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer centered maxWidth={theme.layout.maxFormWidth}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="hand-left-outline" size={32} color={theme.colors.primary} />
        </View>

        <Text style={styles.title}>Welcome back!</Text>
        <Text style={styles.subtitle}>
          Log in to continue your handwriting adventure.
        </Text>

        {formError ? (
          <View style={styles.bannerError} accessibilityLiveRegion="polite">
            <Ionicons name="information-circle-outline" size={20} color={theme.colors.error} />
            <Text style={styles.bannerErrorText}>{formError}</Text>
          </View>
        ) : null}

        <AppTextInput
          label="Parent / Teacher Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            if (formError) setFormError('');
          }}
          placeholder="parent@example.com"
          icon="mail-outline"
          keyboardType="email-address"
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={errors.email}
          testID="login-email-input"
        />

        <AppTextInput
          inputRef={passwordRef}
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            if (formError) setFormError('');
          }}
          placeholder="Enter your password"
          icon="lock-closed-outline"
          secureTextEntry
          autoComplete="password"
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          error={errors.password}
          testID="login-password-input"
        />

        <AppButton
          title="Login"
          icon="log-in-outline"
          onPress={handleLogin}
          loading={submitting}
          style={styles.submitButton}
          testID="login-submit-button"
        />

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New to Handwriting Hero? </Text>
          <Pressable
            onPress={() => navigation.navigate('Register')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go to Register screen"
          >
            <Text style={styles.footerLink}>Register</Text>
          </Pressable>
        </View>

        <View style={styles.prototypeNote}>
          <Ionicons name="phone-portrait-outline" size={16} color={theme.colors.textMuted} />
          <Text style={styles.prototypeNoteText}>
            Prototype mode: accounts are stored locally on this device and are not production-grade secure authentication.
          </Text>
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
    ...theme.shadows.card,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: theme.spacing.base,
  },
  title: {
    fontSize: theme.fontSizes.xxl,
    lineHeight: theme.lineHeights.xxl,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    lineHeight: theme.lineHeights.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  bannerError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.errorSoft,
    padding: theme.spacing.md,
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing.base,
  },
  bannerErrorText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.error,
    lineHeight: 20,
  },
  submitButton: {
    marginTop: theme.spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    flexWrap: 'wrap',
  },
  footerText: {
    fontSize: theme.fontSizes.sm + 1,
    color: theme.colors.textSecondary,
  },
  footerLink: {
    fontSize: theme.fontSizes.sm + 1,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  prototypeNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  prototypeNoteText: {
    flex: 1,
    fontSize: theme.fontSizes.xs,
    lineHeight: 17,
    color: theme.colors.textMuted,
  },
});
