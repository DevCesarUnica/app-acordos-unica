import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  isDisabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const sizeMap: Record<ButtonSize, { height: number; fontSize: number; paddingH: number }> = {
  sm: { height: 36, fontSize: 13, paddingH: 12 },
  md: { height: 48, fontSize: 15, paddingH: 20 },
  lg: { height: 56, fontSize: 17, paddingH: 24 },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const { theme } = useTheme();
  const { colors, borderRadius } = theme;

  const disabled = isDisabled || isLoading;
  const sizeConfig = sizeMap[size];

  const buttonColors = disabled
    ? colors.button.disabled
    : colors.button[variant];

  const containerStyle: ViewStyle = {
    height: sizeConfig.height,
    paddingHorizontal: sizeConfig.paddingH,
    backgroundColor: (buttonColors as any).background,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: fullWidth ? 'stretch' : 'auto',
    ...(variant === 'outline' && {
      borderWidth: 1.5,
      borderColor: disabled ? colors.button.disabled.background : (buttonColors as any).border,
    }),
    opacity: disabled ? 0.6 : 1,
  };

  const labelStyle: TextStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: '600',
    color: disabled ? colors.button.disabled.text : (buttonColors as any).text,
    marginLeft: isLoading ? 8 : 0,
  };

  return (
    <TouchableOpacity
      style={[containerStyle, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
    >
      {isLoading && (
        <ActivityIndicator
          size="small"
          color={disabled ? colors.button.disabled.text : (buttonColors as any).text}
        />
      )}
      <Text style={[labelStyle, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}
