import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/theme';

type CircularProgressProps = {
  /** Progress from 0 to 1 */
  progress: number;
  /** Circle diameter in points */
  size?: number;
  /** Stroke width in points */
  strokeWidth?: number;
  /** Color for the progress arc */
  color?: string;
  /** Background track color */
  trackColor?: string;
  /** Children rendered in the center */
  children?: React.ReactNode;
};

/**
 * Circular progress ring with optional centered content.
 * Used for: Job overview report-ready indicator.
 */
export function CircularProgress({
  progress,
  size = 120,
  strokeWidth = 8,
  color,
  trackColor,
  children,
}: CircularProgressProps) {
  const { colors } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  const progressColor = color ?? colors.accent;
  const bgColor = trackColor ?? colors.border;

  return (
    <View style={{ width: size, height: size, position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={bgColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children && (
        <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
          {children}
        </View>
      )}
    </View>
  );
}
