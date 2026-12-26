import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import theme from '../theme/theme';

/**
 * Cheerful compact SVG illustration for the Child Dashboard header (Prompt 9).
 */
export default function DashboardIllustration({ size = 96 }) {
  return (
    <View
      style={styles.container}
      accessibilityRole="image"
      accessibilityLabel="Friendly pencil and star badge"
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx="50" cy="50" r="44" fill={theme.colors.primarySoft} />
        <Circle cx="76" cy="24" r="10" fill={theme.colors.accentSoft} />
        <Rect
          x="24"
          y="28"
          width="48"
          height="50"
          rx="10"
          fill={theme.colors.canvasPaper}
          stroke={theme.colors.guideLine}
          strokeWidth="2"
        />
        <Line x1="32" y1="42" x2="64" y2="42" stroke={theme.colors.guideLine} strokeWidth="2" />
        <Line x1="32" y1="54" x2="64" y2="54" stroke={theme.colors.guideMidline} strokeWidth="1.5" strokeDasharray="3,3" />
        <Line x1="32" y1="66" x2="64" y2="66" stroke={theme.colors.primary} strokeWidth="1.8" opacity="0.5" />
        <Path
          d="M 35 62 Q 42 46 49 62 T 61 58"
          stroke={theme.colors.secondary}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <G transform="translate(65, 22) rotate(34)">
          <Rect x="0" y="0" width="11" height="7" rx="2.5" fill="#F472B6" />
          <Rect x="0" y="6" width="11" height="4" fill="#CBD5E1" />
          <Rect x="0" y="10" width="11" height="34" fill="#FBBF24" />
          <Path d="M 0 44 L 5.5 55 L 11 44 Z" fill="#FDE68A" />
          <Path d="M 3.5 51 L 5.5 55 L 7.5 51 Z" fill={theme.colors.text} />
        </G>
        <Path
          d="M 78 14 L 80 19 L 85 21 L 80 23 L 78 28 L 76 23 L 71 21 L 76 19 Z"
          fill={theme.colors.accent}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
