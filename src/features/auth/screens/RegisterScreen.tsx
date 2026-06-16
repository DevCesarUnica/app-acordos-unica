import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../../components/layout/Screen';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { useTheme } from '../../../hooks/useTheme';
import { useAuthStore } from '../../../store/authStore';
import { useNotification } from '../../../hooks/useNotification';
import { registerSchema, RegisterFormData } from '../../../utils/validators';
import { AuthStackParamList } from '../../../types/navigation.types';
import { UserRole } from '../../../types/auth.types';

interface Props {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'>;
}

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: 'Gerente', value: 'manager' },
  { label: 'Operador', value: 'operator' },
  { label: 'Administrador', value: 'admin' },
];

export function RegisterScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const { register, isLoading, error, clearError } = useAuthStore();
  const { showError, showSuccess } = useNotification();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'operator' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterFormData) => {
    clearError();
    await register(data);
    if (error) {
      showError(error);
    } else {
      showSuccess('Conta criada com sucesso!');
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginBottom: spacing[4] }}
      >
        <Text style={{ color: colors.text.accent, fontSize: typography.size.base }}>
          ← Voltar
        </Text>
      </TouchableOpacity>

      <Text
        style={{
          fontSize: typography.size['3xl'],
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
          marginBottom: spacing[2],
        }}
      >
        Criar conta
      </Text>
      <Text style={{ color: colors.text.secondary, marginBottom: spacing[6] }}>
        Preencha os dados para solicitar acesso
      </Text>

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nome completo"
            placeholder="Seu nome"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            leftIcon="person-outline"
          />
        )}
      />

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

      {/* Role selector */}
      <Text
        style={{
          fontSize: typography.size.sm,
          fontWeight: typography.weight.semibold,
          color: colors.text.secondary,
          marginBottom: spacing[2],
        }}
      >
        Perfil de acesso
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing[2], marginBottom: spacing[4] }}>
        {ROLE_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => setValue('role', opt.value)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: borderRadius.md,
              borderWidth: 1.5,
              borderColor: selectedRole === opt.value ? colors.text.accent : colors.border.default,
              backgroundColor:
                selectedRole === opt.value ? colors.text.accent : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontSize: typography.size.sm,
                fontWeight: typography.weight.semibold,
                color: selectedRole === opt.value ? colors.text.inverse : colors.text.secondary,
              }}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Senha"
            placeholder="Mínimo 8 caracteres"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            isPassword
            leftIcon="lock-closed-outline"
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirmar senha"
            placeholder="Repita a senha"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
            isPassword
            leftIcon="lock-closed-outline"
          />
        )}
      />

      <Button
        label="Criar conta"
        onPress={handleSubmit(onSubmit)}
        isLoading={isLoading}
        fullWidth
        style={{ marginTop: spacing[4] }}
        size="lg"
      />
    </Screen>
  );
}
