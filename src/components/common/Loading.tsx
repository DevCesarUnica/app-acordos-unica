import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function Loading({ message, fullScreen = false }: LoadingProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  return (
    <View
      style={{
        flex: fullScreen ? 1 : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing[8],
        backgroundColor: fullScreen ? colors.background.primary : undefined,
      }}
    >
      <ActivityIndicator size="large" color={colors.text.accent} />
      {message && (
        <Text
          style={{
            marginTop: spacing[3],
            fontSize: typography.size.base,
            color: colors.text.secondary,
            textAlign: 'center',
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
