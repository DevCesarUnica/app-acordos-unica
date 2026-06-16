import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { Loading } from '../../../components/common/Loading';
import { useTheme } from '../../../hooks/useTheme';
import { useAgreementStore } from '../../../store/agreementStore';
import { useAuthStore } from '../../../store/authStore';
import { useNotification } from '../../../hooks/useNotification';
import { agreementsService } from '../../../services/agreements/agreements.service';
import { paymentUpdateSchema, PaymentUpdateFormData } from '../../../utils/validators';
import { formatCurrency } from '../../../utils/formatters';
import { AgreementsStackParamList } from '../../../types/navigation.types';

interface Props {
  navigation: NativeStackNavigationProp<AgreementsStackParamList, 'PaymentUpdate'>;
  route: RouteProp<AgreementsStackParamList, 'PaymentUpdate'>;
}

export function PaymentUpdateScreen({ navigation, route }: Props) {
  const { agreementId } = route.params;
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;
  const { currentAgreement, isLoading, fetchAgreement } = useAgreementStore();
  const { user } = useAuthStore();
  const { showSuccess, showError } = useNotification();
  const [saving, setSaving] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentUpdateFormData>({
    resolver: zodResolver(paymentUpdateSchema),
    defaultValues: { weekProduction: 0, paidAmount: 0, notes: '' },
  });

  useEffect(() => {
    fetchAgreement(agreementId);
  }, [agreementId]);

  if (isLoading || !currentAgreement) {
    return <Loading fullScreen message="Carregando..." />;
  }

  const agreement = currentAgreement;
  const nextInstallment = agreement.paidInstallments + 1;

  const onSubmit = async (data: PaymentUpdateFormData) => {
    if (!user) return;
    setSaving(true);
    try {
      await agreementsService.recordPayment(
        agreementId,
        {
          installmentNumber: nextInstallment,
          amount: data.paidAmount,
          paidAt: new Date(),
          productionOnWeek: data.weekProduction,
          notes: data.notes,
          registeredBy: user.uid,
        },
        user.uid,
      );
      showSuccess(`Parcela ${nextInstallment} registrada!`);
      navigation.goBack();
    } catch (err: any) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.primary, marginBottom: spacing[6] }}>
        Registrar Pagamento
      </Text>

      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[3] }}>
          {agreement.partnerName}
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Parcela</Text>
            <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary }}>
              {nextInstallment}/{agreement.totalInstallments}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Valor esperado</Text>
            <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.accent }}>
              {formatCurrency(agreement.installmentAmount)}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Saldo restante</Text>
            <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary }}>
              {formatCurrency(agreement.remainingAmount)}
            </Text>
          </View>
        </View>
      </Card>

      <Controller
        control={control}
        name="weekProduction"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Produção da semana (R$)"
            placeholder="0,00"
            value={value ? String(value) : ''}
            onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
            onBlur={onBlur}
            error={errors.weekProduction?.message}
            keyboardType="numeric"
          />
        )}
      />

      <Controller
        control={control}
        name="paidAmount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Valor pago (R$)"
            placeholder={formatCurrency(agreement.installmentAmount)}
            value={value ? String(value) : ''}
            onChangeText={(t) => onChange(parseFloat(t.replace(',', '.')) || 0)}
            onBlur={onBlur}
            error={errors.paidAmount?.message}
            keyboardType="numeric"
          />
        )}
      />

      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Observações (opcional)"
            placeholder="Ex: pagamento parcial por problema operacional..."
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.notes?.message}
            multiline
            numberOfLines={3}
          />
        )}
      />

      <Button
        label="Confirmar pagamento"
        onPress={handleSubmit(onSubmit)}
        isLoading={saving}
        fullWidth
        size="lg"
        style={{ marginTop: spacing[4], marginBottom: spacing[3] }}
      />
      <Button
        label="Cancelar"
        onPress={() => navigation.goBack()}
        variant="ghost"
        fullWidth
        size="md"
        style={{ marginBottom: spacing[8] }}
      />
    </Screen>
  );
}
