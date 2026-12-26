import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { validateRegisterForm } from '../utils/validation';
import theme from '../theme/theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const [childName, setChildName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const handleRegister = async () => {
    setFormError('');
    const result = validateRegisterForm({
      childName,
      email,
      password,
      confirmPassword,
    });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await register({ childName, email, password });
      if (!response.ok) {
        if (response.field) {
          setErrors({ [response.field]: response.error });
        } else {
          setFormError(response.error || 'Could not create the profile. Please try again.');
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
          <Ionicons name="star-outline" size={32} color={theme.colors.secondary} />
        </View>

        <Text style={styles.title}>Create a Child Profile</Text>
        <Text style={styles.subtitle}>
          Let a parent or teacher help set up your practice space.
        </Text>

        {formError ? (
          <View style={styles.bannerError} accessibilityLiveRegion="polite">
            <Ionicons name="information-circle-outline" size={20} color={theme.colors.error} />
            <Text style={styles.bannerErrorText}>{formError}</Text>
          </View>
        ) : null}

        <AppTextInput
          label="Child's Name"
          value={childName}
          onChangeText={(value) => {
            setChildName(value);
            clearFieldError('childName');
          }}
          placeholder="e.g. Maya"
          icon="happy-outline"
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          error={errors.childName}
          testID="register-child-name-input"
        />

        <AppTextInput
          inputRef={emailRef}
          label="Parent / Teacher Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            clearFieldError('email');
          }}
          placeholder="parent@example.com"
          icon="mail-outline"
          keyboardType="email-address"
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={errors.email}
          testID="register-email-input"
        />

        <AppTextInput
          inputRef={passwordRef}
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            clearFieldError('password');
          }}
          placeholder="At least 6 characters"
          icon="lock-closed-outline"
          secureTextEntry
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          error={errors.password}
          helperText="Use a simple prototype password (at least 6 characters)."
          testID="register-password-input"
        />

        <AppTextInput
          inputRef={confirmRef}
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            clearFieldError('confirmPassword');
          }}
          placeholder="Re-enter your password"
          icon="shield-checkmark-outline"
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          error={errors.confirmPassword}
          testID="register-confirm-password-input"
        />

        <AppButton
          title="Register"
          icon="checkmark-circle-outline"
          onPress={handleRegister}
          loading={submitting}
          style={styles.submitButton}
          testID="register-submit-button"
        />

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have a profile? </Text>
          <Pressable
            onPress={() => navigation.navigate('Login')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back to Login screen"
          >
            <Text style={styles.footerLink}>Login</Text>
          </Pressable>
        </View>

        <View style={styles.prototypeNote}>
          <Ionicons name="phone-portrait-outline" size={16} color={theme.colors.textMuted} />
          <Text style={styles.prototypeNoteText}>
            Local prototype storage only — profiles stay on this device and are not encrypted for production security.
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
    backgroundColor: theme.colors.secondarySoft,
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
