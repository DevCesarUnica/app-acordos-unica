import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  isPassword?: boolean;
  isDisabled?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  numberOfLines?: number;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  maxLength?: number;
}

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  error,
  hint,
  isPassword = false,
  isDisabled = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  numberOfLines = 1,
  leftIcon,
  style,
  inputStyle,
  maxLength,
}: InputProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const borderColor = error
    ? colors.border.error
    : isFocused
    ? colors.border.focus
    : colors.border.default;

  return (
    <View style={[{ marginBottom: spacing[4] }, style]}>
      {label && (
        <Text
          style={{
            fontSize: typography.size.sm,
            fontWeight: typography.weight.semibold,
            color: colors.text.secondary,
            marginBottom: spacing[1],
          }}
        >
          {label}
        </Text>
      )}

      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          borderWidth: 1.5,
          borderColor,
          borderRadius: borderRadius.md,
          backgroundColor: colors.background.secondary,
          paddingHorizontal: spacing[3],
          paddingVertical: multiline ? spacing[3] : 0,
          minHeight: multiline ? numberOfLines * 24 + spacing[6] : 48,
        }}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={18}
            color={colors.text.tertiary}
            style={{ marginRight: spacing[2] }}
          />
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.text.tertiary}
          secureTextEntry={isPassword && !showPassword}
          editable={!isDisabled}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          numberOfLines={multiline ? numberOfLines : undefined}
          maxLength={maxLength}
          style={[
            {
              flex: 1,
              fontSize: typography.size.base,
              color: colors.text.primary,
              paddingVertical: multiline ? 0 : 12,
            },
            inputStyle,
          ]}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.text.tertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text
          style={{
            fontSize: typography.size.xs,
            color: colors.border.error,
            marginTop: spacing[1],
          }}
        >
          {error}
        </Text>
      )}
      {hint && !error && (
        <Text
          style={{
            fontSize: typography.size.xs,
            color: colors.text.tertiary,
            marginTop: spacing[1],
          }}
        >
          {hint}
        </Text>
      )}
    </View>
  );
}
