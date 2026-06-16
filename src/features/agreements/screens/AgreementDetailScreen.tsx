import React, { useEffect, useState } from 'react';
import { View, Text, Alert, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Button } from '../../../components/common/Button';
import { Loading } from '../../../components/common/Loading';
import { useTheme } from '../../../hooks/useTheme';
import { useAgreementStore } from '../../../store/agreementStore';
import { useAuthStore } from '../../../store/authStore';
import { useNotification } from '../../../hooks/useNotification';
import { agreementsService } from '../../../services/agreements/agreements.service';
import { formatCurrency, formatDate, formatDatetime, agreementTypeLabel } from '../../../utils/formatters';
import { AgreementsStackParamList } from '../../../types/navigation.types';
import { PaymentRecord } from '../../../types/agreement.types';

interface Props {
  navigation: NativeStackNavigationProp<AgreementsStackParamList, 'AgreementDetail'>;
  route: RouteProp<AgreementsStackParamList, 'AgreementDetail'>;
}

export function AgreementDetailScreen({ navigation, route }: Props) {
  const { agreementId } = route.params;
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const { currentAgreement, isLoading, fetchAgreement, clearCurrentAgreement } = useAgreementStore();
  const { user } = useAuthStore();
  const { showSuccess, showError } = useNotification();
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchAgreement(agreementId);
    return () => clearCurrentAgreement();
  }, [agreementId]);

  if (isLoading || !currentAgreement) {
    return <Loading fullScreen message="Carregando acordo..." />;
  }

  const agreement = currentAgreement;
  const progressPct = Math.min(100, (agreement.paidInstallments / agreement.totalInstallments) * 100);

  const handleCancel = () => {
    Alert.alert(
      'Cancelar acordo',
      'Tem certeza que deseja cancelar este acordo? Esta ação não pode ser desfeita.',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Cancelar acordo',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              await agreementsService.updateAgreementStatus(agreementId, 'cancelled');
              showSuccess('Acordo cancelado.');
              navigation.goBack();
            } catch (err: any) {
              showError(err.message);
            } finally {
              setCancelling(false);
            }
          },
        },
      ],
    );
  };

  const InfoRow = ({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing[2] }}>
      <Text style={{ color: colors.text.secondary, fontSize: typography.size.sm }}>{label}</Text>
      <Text style={{ color: accent ? colors.text.accent : colors.text.primary, fontWeight: typography.weight.semibold, fontSize: typography.size.sm }}>
        {value}
      </Text>
    </View>
  );

  const renderPayment = ({ item }: { item: PaymentRecord }) => (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing[2],
        borderBottomWidth: 1,
        borderBottomColor: colors.border.default,
      }}
    >
      <View>
        <Text style={{ fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text.primary }}>
          Parcela {item.installmentNumber}
        </Text>
        <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>
          {formatDatetime(item.paidAt)}
        </Text>
      </View>
      <Text style={{ fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.status.active.text }}>
        {formatCurrency(item.amount)}
      </Text>
    </View>
  );

  return (
    <Screen scrollable>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[4] }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.primary }}>
            {agreement.partnerName}
          </Text>
          <Text style={{ color: colors.text.tertiary, marginTop: 2 }}>
            #{agreement.partnerCode} · {agreementTypeLabel(agreement.type)}
          </Text>
        </View>
        <StatusBadge type={agreement.status} />
      </View>

      {/* Progress */}
      <Card style={{ marginBottom: spacing[4] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[2] }}>
          <Text style={{ fontSize: typography.size.sm, color: colors.text.secondary }}>Progresso de pagamento</Text>
          <Text style={{ fontSize: typography.size.sm, fontWeight: typography.weight.bold, color: colors.text.primary }}>
            {agreement.paidInstallments}/{agreement.totalInstallments} parcelas
          </Text>
        </View>
        <View style={{ height: 8, backgroundColor: colors.background.tertiary, borderRadius: borderRadius.full }}>
          <View style={{ height: 8, width: `${progressPct}%`, backgroundColor: colors.text.accent, borderRadius: borderRadius.full }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[3] }}>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.status.active.text }}>
              {formatCurrency(agreement.paidAmount)}
            </Text>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Pago</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.accent }}>
              {formatCurrency(agreement.remainingAmount)}
            </Text>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Restante</Text>
          </View>
        </View>
      </Card>

      {/* Detalhes */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[2] }}>
          Detalhes do Acordo
        </Text>
        <InfoRow label="Total do acordo" value={formatCurrency(agreement.totalAmount)} />
        <InfoRow label="Valor da parcela" value={formatCurrency(agreement.installmentAmount)} accent />
        <InfoRow label="Produção média" value={formatCurrency(agreement.averageProduction)} />
        <InfoRow label="Comissão média" value={formatCurrency(agreement.averageCommission)} />
        <InfoRow label="Retenção" value={`${agreement.retentionPercentage}%`} />
        <InfoRow label="Criado em" value={formatDate(agreement.createdAt)} />
        <InfoRow label="Viabilidade" value={agreement.viability === 'viable' ? 'Viável' : 'Não Viável'} accent={agreement.viability === 'viable'} />
      </Card>

      {/* Histórico de pagamentos */}
      <Card style={{ marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[3] }}>
          Histórico de Pagamentos
        </Text>
        {agreement.paymentHistory.length === 0 ? (
          <Text style={{ color: colors.text.tertiary, textAlign: 'center', padding: spacing[4] }}>
            Nenhum pagamento registrado
          </Text>
        ) : (
          <FlatList
            data={agreement.paymentHistory}
            keyExtractor={(item) => item.id}
            renderItem={renderPayment}
            scrollEnabled={false}
          />
        )}
      </Card>

      {/* Actions */}
      {agreement.status === 'active' && (
        <>
          <Button
            label="Registrar pagamento"
            onPress={() => navigation.navigate('PaymentUpdate', { agreementId })}
            fullWidth
            size="lg"
            style={{ marginBottom: spacing[3] }}
          />
          <Button
            label="Cancelar acordo"
            onPress={handleCancel}
            variant="outline"
            fullWidth
            size="md"
            isLoading={cancelling}
            style={{ marginBottom: spacing[8] }}
          />
        </>
      )}
    </Screen>
  );
}
