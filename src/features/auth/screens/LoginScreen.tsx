import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../../components/layout/Screen';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { useTheme } from '../../../hooks/useTheme';
import { useAuthStore } from '../../../store/authStore';
import { useNotification } from '../../../hooks/useNotification';
import { loginSchema, LoginFormData } from '../../../utils/validators';
import { AuthStackParamList } from '../../../types/navigation.types';

interface Props {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
}

export function LoginScreen({ navigation }: Props) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors, typography, spacing } = theme;
  const { login, isLoading, error, clearError } = useAuthStore();
  const { showError } = useNotification();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    clearError();
    await login(data);
    if (error) showError(error);
  };

  return (
    <Screen scrollable keyboardAvoiding>
      {/* Theme toggle */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={{ alignSelf: 'flex-end', padding: spacing[2] }}
      >
        <Text style={{ fontSize: 22 }}>{isDark ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      {/* Logo area */}
      <View style={{ alignItems: 'center', marginTop: spacing[8], marginBottom: spacing[10] }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            backgroundColor: colors.text.accent,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing[4],
          }}
        >
          <Text style={{ fontSize: 36, color: colors.text.inverse }}>U</Text>
        </View>
        <Text
          style={{
            fontSize: typography.size['3xl'],
            fontWeight: typography.weight.extrabold,
            color: colors.text.primary,
            letterSpacing: -0.5,
          }}
        >
          Acordos Univa
        </Text>
        <Text
          style={{
            fontSize: typography.size.base,
            color: colors.text.secondary,
            marginTop: spacing[1],
          }}
        >
          Gestão de acordos financeiros
        </Text>
      </View>

      {/* Form */}
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="E-mail"
            placeholder="seu@email.com.br"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Senha"
            placeholder="••••••••"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            isPassword
            leftIcon="lock-closed-outline"
          />
        )}
      />

      <Button
        label="Entrar"
        onPress={handleSubmit(onSubmit)}
        isLoading={isLoading}
        fullWidth
        style={{ marginTop: spacing[4] }}
        size="lg"
      />

      <TouchableOpacity
        onPress={() => navigation.navigate('Register')}
        style={{ alignItems: 'center', marginTop: spacing[6] }}
      >
        <Text style={{ color: colors.text.secondary, fontSize: typography.size.base }}>
          Não tem conta?{' '}
          <Text style={{ color: colors.text.accent, fontWeight: typography.weight.semibold }}>
            Solicite acesso
          </Text>
        </Text>
      </TouchableOpacity>

      <Text
        style={{
          textAlign: 'center',
          marginTop: spacing[12],
          fontSize: typography.size.xs,
          color: colors.text.tertiary,
        }}
      >
        © 2024 Unica Promotora. Todos os direitos reservados.
      </Text>
    </Screen>
  );
}
