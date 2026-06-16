import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useTheme } from '../../../hooks/useTheme';
import { useAuthStore } from '../../../store/authStore';
import { formatDate } from '../../../utils/formatters';
import { UserRole } from '../../../types/auth.types';

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  manager: 'Gerente',
  operator: 'Operador',
};

export function ProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja encerrar a sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) return null;

  const MenuItem = ({
    icon,
    label,
    value,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.border.default,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: colors.background.secondary,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: spacing[3],
        }}
      >
        <Ionicons name={icon} size={18} color={colors.text.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: typography.size.base, color: colors.text.primary, fontWeight: typography.weight.medium }}>
          {label}
        </Text>
        {value && (
          <Text style={{ fontSize: typography.size.sm, color: colors.text.tertiary, marginTop: 1 }}>
            {value}
          </Text>
        )}
      </View>
      {onPress && <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />}
    </TouchableOpacity>
  );

  return (
    <Screen scrollable>
      <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.primary, marginBottom: spacing[6] }}>
        Perfil
      </Text>

      {/* Avatar */}
      <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: colors.text.accent,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing[3],
          }}
        >
          <Text style={{ fontSize: typography.size['3xl'], color: colors.text.inverse, fontWeight: typography.weight.bold }}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={{ fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.text.primary }}>
          {user.name}
        </Text>
        <View
          style={{
            marginTop: spacing[2],
            paddingHorizontal: spacing[3],
            paddingVertical: spacing[1],
            backgroundColor: colors.background.secondary,
            borderRadius: borderRadius.full,
          }}
        >
          <Text style={{ fontSize: typography.size.sm, color: colors.text.secondary, fontWeight: typography.weight.semibold }}>
            {ROLE_LABELS[user.role]}
          </Text>
        </View>
      </View>

      {/* Account info */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[2] }}>
          Conta
        </Text>
        <MenuItem icon="mail-outline" label="E-mail" value={user.email} />
        <MenuItem icon="calendar-outline" label="Membro desde" value={formatDate(user.createdAt)} />
        <MenuItem icon="shield-checkmark-outline" label="Perfil" value={ROLE_LABELS[user.role]} />
      </Card>

      {/* Preferences */}
      <Card style={{ marginBottom: spacing[6] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[2] }}>
          Preferências
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: spacing[3],
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: colors.background.secondary,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: spacing[3],
            }}
          >
            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.text.accent} />
          </View>
          <Text style={{ flex: 1, fontSize: typography.size.base, color: colors.text.primary, fontWeight: typography.weight.medium }}>
            {isDark ? 'Modo escuro ativo' : 'Modo claro ativo'}
          </Text>
          <TouchableOpacity
            onPress={toggleTheme}
            style={{
              width: 48,
              height: 28,
              borderRadius: 14,
              backgroundColor: isDark ? colors.text.accent : colors.border.default,
              justifyContent: 'center',
              paddingHorizontal: 3,
            }}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: colors.text.inverse,
                alignSelf: isDark ? 'flex-end' : 'flex-start',
              }}
            />
          </TouchableOpacity>
        </View>
      </Card>

      <Button
        label="Encerrar sessão"
        onPress={handleLogout}
        variant="outline"
        fullWidth
        size="lg"
        style={{ marginBottom: spacing[8] }}
      />

      <Text style={{ textAlign: 'center', fontSize: typography.size.xs, color: colors.text.tertiary }}>
        Versão 1.0.0 · Unica Promotora
      </Text>
    </Screen>
  );
}
