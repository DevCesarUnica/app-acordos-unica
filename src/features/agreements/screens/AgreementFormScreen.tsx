import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../../components/layout/Screen';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { useTheme } from '../../../hooks/useTheme';
import { agreementFormSchema, AgreementFormData } from '../../../utils/validators';
import { calculateAgreement } from '../../calculator/engine/agreementCalculator';
import { AgreementCalculationInput, AgreementType } from '../../../types/agreement.types';
import { AgreementsStackParamList } from '../../../types/navigation.types';

interface Props {
  navigation: NativeStackNavigationProp<AgreementsStackParamList, 'AgreementForm'>;
}

export function AgreementFormScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const [agreementType, setAgreementType] = useState<AgreementType>('production');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AgreementFormData>({
    resolver: zodResolver(agreementFormSchema),
    defaultValues: {
      partnerCode: '',
      partnerName: '',
      commissionPercentage: 0,
      debitAmount: 0,
      agreementType: 'production',
      productionMonth1: 0,
      productionMonth2: 0,
      productionMonth3: 0,
    },
  });

  const onSubmit = (data: AgreementFormData) => {
    const input: AgreementCalculationInput = {
      partnerId: data.partnerCode,
      partnerCode: data.partnerCode,
      partnerName: data.partnerName,
      productionMonths: [
        { month: 'Mês 1', value: data.productionMonth1 },
        { month: 'Mês 2', value: data.productionMonth2 },
        { month: 'Mês 3', value: data.productionMonth3 },
      ],
      commissionPercentage: data.commissionPercentage,
      debitAmount: data.debitAmount,
      agreementType,
      pixInterestRate: data.pixInterestRate,
    };

    const result = calculateAgreement(input);
    navigation.navigate('AgreementSummary', { input, result });
  };

  const TypeButton = ({ type, label }: { type: AgreementType; label: string }) => (
    <TouchableOpacity
      onPress={() => setAgreementType(type)}
      style={{
        flex: 1,
        height: 44,
        borderRadius: borderRadius.md,
        borderWidth: 1.5,
        borderColor: agreementType === type ? colors.text.accent : colors.border.default,
        backgroundColor: agreementType === type ? colors.text.accent : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontSize: typography.size.base,
          fontWeight: typography.weight.semibold,
          color: agreementType === type ? colors.text.inverse : colors.text.secondary,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Screen scrollable keyboardAvoiding>
      <Text
        style={{
          fontSize: typography.size['2xl'],
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
          marginBottom: spacing[6],
        }}
      >
        Novo acordo
      </Text>

      {/* Tipo de acordo */}
      <Text
        style={{
          fontSize: typography.size.sm,
          fontWeight: typography.weight.semibold,
          color: colors.text.secondary,
          marginBottom: spacing[2],
        }}
      >
        Tipo de acordo
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[5] }}>
        <TypeButton type="production" label="Via Produção" />
        <TypeButton type="pix" label="Via PIX" />
      </View>

      {/* Dados do parceiro */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text
          style={{
            fontSize: typography.size.md,
            fontWeight: typography.weight.bold,
            color: colors.text.primary,
            marginBottom: spacing[3],
          }}
        >
          Dados do Parceiro
        </Text>

        <Controller
          control={control}
          name="partnerCode"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Código do parceiro"
              placeholder="Ex: P0001"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.partnerCode?.message}
              autoCapitalize="characters"
            />
          )}
        />

        <Controller
          control={control}
          name="partnerName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Nome do parceiro"
              placeholder="Nome completo"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.partnerName?.message}
            />
          )}
        />
      </Card>

      {/* Produção */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text
          style={{
            fontSize: typography.size.md,
            fontWeight: typography.weight.bold,
            color: colors.text.primary,
            marginBottom: spacing[1],
          }}
        >
          Produção (últimos 3 meses)
        </Text>
        <Text
          style={{
            fontSize: typography.size.sm,
            color: colors.text.tertiary,
            marginBottom: spacing[3],
          }}
        >
          Base de cálculo para média de produção
        </Text>

        {(['productionMonth1', 'productionMonth2', 'productionMonth3'] as const).map((field, i) => (
          <Controller
            key={field}
            control={control}
            name={field}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={`Mês ${i + 1}`}
                placeholder="R$ 0,00"
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
                onBlur={onBlur}
                error={(errors as any)[field]?.message}
                keyboardType="numeric"
              />
            )}
          />
        ))}
      </Card>

      {/* Financeiro */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text
          style={{
            fontSize: typography.size.md,
            fontWeight: typography.weight.bold,
            color: colors.text.primary,
            marginBottom: spacing[3],
          }}
        >
          Dados Financeiros
        </Text>

        <Controller
          control={control}
          name="commissionPercentage"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="% de comissão"
              placeholder="Ex: 2.5"
              value={value ? String(value) : ''}
              onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
              onBlur={onBlur}
              error={errors.commissionPercentage?.message}
              keyboardType="numeric"
              hint="Percentual sobre a produção"
            />
          )}
        />

        <Controller
          control={control}
          name="debitAmount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Valor do débito (R$)"
              placeholder="0,00"
              value={value ? String(value) : ''}
              onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
              onBlur={onBlur}
              error={errors.debitAmount?.message}
              keyboardType="numeric"
            />
          )}
        />

        {agreementType === 'pix' && (
          <Controller
            control={control}
            name="pixInterestRate"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Taxa de juros PIX (% a.m.)"
                placeholder="Ex: 1.5"
                value={value ? String(value) : ''}
                onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
                onBlur={onBlur}
                error={errors.pixInterestRate?.message}
                keyboardType="numeric"
                hint="Juros compostos mensais"
              />
            )}
          />
        )}
      </Card>

      <Button
        label="Calcular acordo"
        onPress={handleSubmit(onSubmit)}
        fullWidth
        size="lg"
        style={{ marginTop: spacing[2], marginBottom: spacing[8] }}
      />
    </Screen>
  );
}
