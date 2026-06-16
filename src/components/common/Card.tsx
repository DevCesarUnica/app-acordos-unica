import React from 'react';
import { View, ViewStyle, Platform } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = { none: 0, sm: 12, md: 16, lg: 24 };

export function Card({ children, style, padding = 'md' }: CardProps) {
  const { theme } = useTheme();
  const { colors, borderRadius } = theme;

  const shadow = Platform.select({
    ios: {
      shadowColor: colors.shadow.color,
      shadowOpacity: colors.shadow.opacity,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 8,
    },
    android: { elevation: 3 },
    default: {},
  });

  return (
    <View
      style={[
        {
          backgroundColor: colors.background.card,
          borderRadius: borderRadius.xl,
          padding: paddingMap[padding],
          borderWidth: 1,
          borderColor: colors.border.default,
          ...shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
