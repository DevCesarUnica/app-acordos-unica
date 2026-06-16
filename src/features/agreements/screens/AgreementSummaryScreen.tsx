import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useTheme } from '../../../hooks/useTheme';
import { useAuthStore } from '../../../store/authStore';
import { useNotification } from '../../../hooks/useNotification';
import { agreementsService } from '../../../services/agreements/agreements.service';
import { recalculateWithCustomInstallments } from '../../calculator/engine/agreementCalculator';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { AgreementsStackParamList } from '../../../types/navigation.types';

interface Props {
  navigation: NativeStackNavigationProp<AgreementsStackParamList, 'AgreementSummary'>;
  route: RouteProp<AgreementsStackParamList, 'AgreementSummary'>;
}

export function AgreementSummaryScreen({ navigation, route }: Props) {
  const { input, result: initialResult } = route.params;
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const { user } = useAuthStore();
  const { showSuccess, showError } = useNotification();
  const [isSaving, setIsSaving] = useState(false);
  const [customInstallments, setCustomInstallments] = useState(
    initialResult.suggestedInstallments,
  );

  const result = customInstallments !== initialResult.suggestedInstallments
    ? recalculateWithCustomInstallments(input, customInstallments)
    : initialResult;

  const maxInstallments = initialResult.suggestedInstallments;

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const id = await agreementsService.createAgreement(input, result, user.uid, customInstallments);
      showSuccess('Acordo criado com sucesso!');
      navigation.reset({ index: 0, routes: [{ name: 'AgreementList' }] });
    } catch (err: any) {
      showError(err.message ?? 'Erro ao salvar acordo.');
    } finally {
      setIsSaving(false);
    }
  };

  const InfoRow = ({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[2] }}>
      <Text style={{ fontSize: typography.size.base, color: colors.text.secondary }}>{label}</Text>
      <Text
        style={{
          fontSize: typography.size.base,
          fontWeight: highlight ? typography.weight.bold : typography.weight.semibold,
          color: highlight ? colors.text.accent : colors.text.primary,
        }}
      >
        {value}
      </Text>
    </View>
  );

  const Divider = () => (
    <View style={{ height: 1, backgroundColor: colors.border.default, marginVertical: spacing[1] }} />
  );

  return (
    <Screen scrollable>
      <Text
        style={{
          fontSize: typography.size['2xl'],
          fontWeight: typography.weight.extrabold,
          color: colors.text.primary,
          marginBottom: spacing[2],
        }}
      >
        Resumo do Acordo
      </Text>
      <Text style={{ color: colors.text.tertiary, marginBottom: spacing[6] }}>
        Revise os dados antes de confirmar
      </Text>

      {/* Viabilidade */}
      <Card
        style={{
          marginBottom: spacing[4],
          borderLeftWidth: 4,
          borderLeftColor: result.viability === 'viable' ? colors.status.viable.text : colors.status.not_viable.text,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[2] }}>
          <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary }}>
            Viabilidade
          </Text>
          <StatusBadge type={result.viability} />
        </View>
        <Text style={{ fontSize: typography.size.sm, color: colors.text.secondary, lineHeight: 20 }}>
          {result.viabilityReason}
        </Text>
      </Card>

      {/* Parceiro */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[3] }}>
          Parceiro
        </Text>
        <InfoRow label="Código" value={input.partnerCode} />
        <Divider />
        <InfoRow label="Nome" value={input.partnerName} />
        <Divider />
        <InfoRow label="Tipo" value={input.agreementType === 'pix' ? 'Via PIX' : 'Via Produção'} />
      </Card>

      {/* Cálculo */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[3] }}>
          Dados de Cálculo
        </Text>
        <InfoRow label="Produção média" value={formatCurrency(result.averageProduction)} />
        <Divider />
        <InfoRow label="Comissão média" value={formatCurrency(result.averageCommission)} />
        <Divider />
        <InfoRow
          label={`Retenção (${formatPercentage(result.retentionPercentage)})`}
          value={formatCurrency(result.retentionAmount)}
          highlight
        />
        {result.pixInterestApplied !== undefined && (
          <>
            <Divider />
            <InfoRow label="Juros PIX" value={formatCurrency(result.pixInterestApplied)} />
          </>
        )}
      </Card>

      {/* Parcelamento */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[3] }}>
          Parcelamento
        </Text>
        <InfoRow label="Valor do débito" value={formatCurrency(input.debitAmount)} />
        {result.totalWithInterest !== undefined && (
          <>
            <Divider />
            <InfoRow label="Total com juros" value={formatCurrency(result.totalWithInterest)} highlight />
          </>
        )}
        <Divider />

        {/* Parcelas selector */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[2] }}>
          <Text style={{ fontSize: typography.size.base, color: colors.text.secondary }}>Parcelas</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TouchableOpacity
              onPress={() => setCustomInstallments((v) => Math.max(1, v - 1))}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: colors.background.secondary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="remove" size={16} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={{ fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.text.primary, minWidth: 32, textAlign: 'center' }}>
              {customInstallments}x
            </Text>
            <TouchableOpacity
              onPress={() => setCustomInstallments((v) => Math.min(maxInstallments, v + 1))}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: colors.background.secondary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={16} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <Divider />
        <InfoRow label="Valor da parcela" value={formatCurrency(result.installmentAmount)} highlight />
      </Card>

      <Button
        label="Confirmar e salvar acordo"
        onPress={handleSave}
        isLoading={isSaving}
        fullWidth
        size="lg"
        style={{ marginBottom: spacing[3] }}
      />
      <Button
        label="Voltar e editar"
        onPress={() => navigation.goBack()}
        variant="outline"
        fullWidth
        size="lg"
        style={{ marginBottom: spacing[8] }}
      />
    </Screen>
  );
}
