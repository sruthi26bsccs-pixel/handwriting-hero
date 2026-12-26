import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../theme/theme';

/**
 * Safe, keyboard-friendly, tablet-centered screen container.
 * Supports `scrollEnabled` so drawing canvases can lock scrolling mid-stroke.
 */
export default function ScreenContainer({
  children,
  scroll = true,
  scrollEnabled = true,
  centered = false,
  maxWidth = theme.layout.maxContentWidth,
  contentContainerStyle,
  style,
}) {
  const innerContent = (
    <View
      style={[
        styles.inner,
        centered && styles.centered,
        maxWidth ? { maxWidth, width: '100%', alignSelf: 'center' } : null,
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, style]} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            scrollEnabled={scrollEnabled}
            contentContainerStyle={[
              styles.scrollContent,
              centered && styles.scrollCentered,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {innerContent}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.staticContainer]}>{innerContent}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
  },
  scrollCentered: {
    justifyContent: 'center',
  },
  staticContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.base,
  },
  inner: {
    width: '100%',
  },
  centered: {
    justifyContent: 'center',
  },
});
