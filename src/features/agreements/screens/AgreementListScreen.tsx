import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Loading } from '../../../components/common/Loading';
import { useTheme } from '../../../hooks/useTheme';
import { useAgreementStore } from '../../../store/agreementStore';
import { formatCurrency, formatDate, agreementTypeLabel } from '../../../utils/formatters';
import { AgreementSummary, AgreementStatus } from '../../../types/agreement.types';

const FILTERS: { label: string; value: AgreementStatus | 'all' }[] = [
  { label: 'Todos', value: 'all' },
  { label: 'Ativos', value: 'active' },
  { label: 'Concluídos', value: 'completed' },
  { label: 'Em Atraso', value: 'overdue' },
  { label: 'Cancelados', value: 'cancelled' },
];

export function AgreementListScreen() {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const navigation = useNavigation<any>();
  const { agreements, isLoading, subscribeToAgreements, cancelSubscription } = useAgreementStore();
  const [activeFilter, setActiveFilter] = useState<AgreementStatus | 'all'>('all');

  useEffect(() => {
    subscribeToAgreements(activeFilter !== 'all' ? { status: activeFilter } : undefined);
    return () => cancelSubscription();
  }, [activeFilter]);

  const renderItem = ({ item }: { item: AgreementSummary }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('AgreementDetail', { agreementId: item.id })}
      activeOpacity={0.8}
    >
      <Card style={{ marginBottom: spacing[3] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, marginRight: spacing[2] }}>
            <Text
              style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary }}
              numberOfLines={1}
            >
              {item.partnerName}
            </Text>
            <Text style={{ fontSize: typography.size.sm, color: colors.text.tertiary, marginTop: 2 }}>
              #{item.partnerCode} · {agreementTypeLabel(item.type)} · {formatDate(item.createdAt)}
            </Text>
          </View>
          <StatusBadge type={item.status} size="sm" />
        </View>

        <View style={{ flexDirection: 'row', marginTop: spacing[3], gap: spacing[4] }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Total</Text>
            <Text style={{ fontSize: typography.size.base, fontWeight: typography.weight.semibold, color: colors.text.primary }}>
              {formatCurrency(item.totalAmount)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Saldo</Text>
            <Text style={{ fontSize: typography.size.base, fontWeight: typography.weight.semibold, color: colors.text.accent }}>
              {formatCurrency(item.remainingAmount)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Progresso</Text>
            <Text style={{ fontSize: typography.size.base, fontWeight: typography.weight.semibold, color: colors.text.primary }}>
              {item.paidInstallments}/{item.totalInstallments}x
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={{ height: 4, backgroundColor: colors.background.tertiary, borderRadius: borderRadius.full, marginTop: spacing[3] }}>
          <View
            style={{
              height: 4,
              backgroundColor: colors.text.accent,
              borderRadius: borderRadius.full,
              width: `${Math.min(100, (item.paidInstallments / item.totalInstallments) * 100)}%`,
            }}
          />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <Screen>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[4] }}>
        <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.primary }}>
          Acordos
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AgreementForm')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.text.accent,
            paddingHorizontal: spacing[3],
            paddingVertical: spacing[2],
            borderRadius: borderRadius.full,
            gap: spacing[1],
          }}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: typography.size.sm, fontWeight: typography.weight.semibold }}>
            Novo
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter chips */}
      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={(item) => item.value}
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: spacing[4] }}
        contentContainerStyle={{ gap: spacing[2] }}
        renderItem={({ item: filter }) => (
          <TouchableOpacity
            onPress={() => setActiveFilter(filter.value)}
            style={{
              paddingHorizontal: spacing[3],
              paddingVertical: spacing[2],
              borderRadius: borderRadius.full,
              backgroundColor: activeFilter === filter.value ? colors.text.accent : colors.background.secondary,
              borderWidth: 1,
              borderColor: activeFilter === filter.value ? colors.text.accent : colors.border.default,
            }}
          >
            <Text
              style={{
                fontSize: typography.size.sm,
                fontWeight: typography.weight.semibold,
                color: activeFilter === filter.value ? '#FFFFFF' : colors.text.secondary,
              }}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {isLoading ? (
        <Loading message="Carregando acordos..." />
      ) : (
        <FlatList
          data={agreements}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', padding: spacing[10] }}>
              <Ionicons name="document-outline" size={48} color={colors.text.tertiary} />
              <Text style={{ color: colors.text.tertiary, marginTop: spacing[3], textAlign: 'center' }}>
                Nenhum acordo encontrado
              </Text>
            </View>
          }
        />
      )}
    </Screen>
  );
}
