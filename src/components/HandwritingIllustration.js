import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Line,
  Path,
  Rect,
  Text as SvgText,
  G,
} from 'react-native-svg';
import theme from '../theme/theme';

/**
 * Simple, calm handwriting-themed SVG illustration for the Welcome screen.
 */
export default function HandwritingIllustration({ width = 280, height = 210 }) {
  return (
    <View
      style={styles.container}
      accessibilityRole="image"
      accessibilityLabel="Illustration of a lined notebook with handwritten letters A, b, c and a pencil"
    >
      <Svg width={width} height={height} viewBox="0 0 280 210">
        <Circle cx="140" cy="108" r="88" fill={theme.colors.primarySoft} opacity="0.7" />
        <Circle cx="66" cy="64" r="24" fill={theme.colors.secondarySoft} opacity="0.85" />
        <Circle cx="218" cy="150" r="28" fill={theme.colors.accentSoft} opacity="0.9" />

        <Rect x="48" y="42" width="174" height="134" rx="18" fill="#CBD5E1" opacity="0.35" />
        <Rect
          x="44"
          y="36"
          width="174"
          height="134"
          rx="18"
          fill={theme.colors.canvasPaper}
          stroke={theme.colors.guideLine}
          strokeWidth="2.5"
        />

        {[66, 94, 122, 150, 178, 198].map((cx) => (
          <G key={cx}>
            <Circle cx={cx} cy="48" r="4" fill={theme.colors.guideLine} />
            <Path
              d={`M ${cx} 28 C ${cx - 5} 28, ${cx - 5} 48, ${cx} 48`}
              stroke={theme.colors.primary}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </G>
        ))}

        <Line x1="60" y1="82" x2="202" y2="82" stroke={theme.colors.guideLine} strokeWidth="2" />
        <Line
          x1="60"
          y1="100"
          x2="202"
          y2="100"
          stroke={theme.colors.guideLine}
          strokeWidth="1.5"
          strokeDasharray="5,5"
        />
        <Line x1="60" y1="118" x2="202" y2="118" stroke={theme.colors.primary} strokeWidth="1.8" opacity="0.55" />
        <Line x1="60" y1="138" x2="202" y2="138" stroke={theme.colors.guideLine} strokeWidth="2" />
        <Line x1="60" y1="154" x2="202" y2="154" stroke={theme.colors.primary} strokeWidth="1.5" opacity="0.4" />

        <SvgText x="74" y="116" fill={theme.colors.primary} fontSize="44" fontWeight="bold">
          A
        </SvgText>
        <SvgText x="116" y="116" fill={theme.colors.secondary} fontSize="42" fontWeight="bold">
          b
        </SvgText>
        <SvgText x="150" y="116" fill={theme.colors.lavender} fontSize="40" fontWeight="bold">
          c
        </SvgText>

        <Path
          d="M 66 150 Q 82 132 98 150 T 130 150 T 162 150"
          stroke={theme.colors.accent}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        <G transform="translate(206, 52) rotate(32)">
          <Rect x="0" y="0" width="22" height="14" rx="5" fill="#F472B6" />
          <Rect x="0" y="11" width="22" height="7" fill="#CBD5E1" />
          <Rect x="0" y="18" width="22" height="66" fill="#FBBF24" />
          <Rect x="6" y="18" width="10" height="66" fill="#F59E0B" opacity="0.35" />
          <Path d="M 0 84 L 11 106 L 22 84 Z" fill="#FDE68A" />
          <Path d="M 7.5 99 L 11 106 L 14.5 99 Z" fill={theme.colors.text} />
        </G>

        <Path
          d="M 28 96 L 31 104 L 39 107 L 31 110 L 28 118 L 25 110 L 17 107 L 25 104 Z"
          fill={theme.colors.accent}
        />
        <Path
          d="M 244 38 L 246 43 L 251 45 L 246 47 L 244 52 L 242 47 L 237 45 L 242 43 Z"
          fill={theme.colors.secondary}
        />
        <Circle cx="36" cy="146" r="4" fill={theme.colors.lavender} opacity="0.7" />
        <Circle cx="246" cy="112" r="4.5" fill={theme.colors.primary} opacity="0.6" />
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
