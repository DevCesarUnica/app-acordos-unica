import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { AgreementStatus, ViabilityStatus } from '../../types/agreement.types';
import { statusLabel, viabilityLabel } from '../../utils/formatters';

type BadgeType = AgreementStatus | ViabilityStatus;

interface StatusBadgeProps {
  type: BadgeType;
  size?: 'sm' | 'md';
}

function isBadgeStatus(type: BadgeType): type is AgreementStatus {
  return ['active', 'completed', 'cancelled', 'overdue'].includes(type);
}

export function StatusBadge({ type, size = 'md' }: StatusBadgeProps) {
  const { theme } = useTheme();
  const { colors, typography, borderRadius } = theme;

  const statusColors = isBadgeStatus(type)
    ? colors.status[type as AgreementStatus]
    : colors.status[type as ViabilityStatus];

  const label = isBadgeStatus(type)
    ? statusLabel(type as AgreementStatus)
    : viabilityLabel(type as ViabilityStatus);

  return (
    <View
      style={{
        backgroundColor: statusColors.background,
        paddingHorizontal: size === 'sm' ? 8 : 12,
        paddingVertical: size === 'sm' ? 3 : 5,
        borderRadius: borderRadius.full,
        alignSelf: 'flex-start',
      }}
    >
      <Text
        style={{
          fontSize: size === 'sm' ? typography.size.xs : typography.size.sm,
          fontWeight: typography.weight.semibold,
          color: statusColors.text,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
