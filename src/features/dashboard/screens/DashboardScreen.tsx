import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/common/Card';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Loading } from '../../../components/common/Loading';
import { useTheme } from '../../../hooks/useTheme';
import { useAuthStore, useAgreementStore } from '../../../store';
import { formatCurrency, formatDate, agreementTypeLabel } from '../../../utils/formatters';
import { AgreementSummary } from '../../../types/agreement.types';

export function DashboardScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;
  const { user } = useAuthStore();
  const { agreements, isLoading, subscribeToAgreements, cancelSubscription } = useAgreementStore();
  const navigation = useNavigation<any>();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    subscribeToAgreements();
    return () => cancelSubscription();
  }, []);

  const activeCount = agreements.filter((a) => a.status === 'active').length;
  const totalVolume = agreements.reduce((sum, a) => sum + a.totalAmount, 0);
  const overdueCount = agreements.filter((a) => a.status === 'overdue').length;

  const onRefresh = async () => {
    setRefreshing(true);
    subscribeToAgreements();
    setRefreshing(false);
  };

  const renderAgreement = ({ item }: { item: AgreementSummary }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('AgreementDetail', { agreementId: item.id })}
      activeOpacity={0.8}
    >
      <Card style={{ marginBottom: spacing[3] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: typography.size.md,
                fontWeight: typography.weight.bold,
                color: colors.text.primary,
              }}
              numberOfLines={1}
            >
              {item.partnerName}
            </Text>
            <Text style={{ fontSize: typography.size.sm, color: colors.text.tertiary, marginTop: 2 }}>
              #{item.partnerCode} · {agreementTypeLabel(item.type)}
            </Text>
          </View>
          <StatusBadge type={item.status} size="sm" />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[3] }}>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Total</Text>
            <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary }}>
              {formatCurrency(item.totalAmount)}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Restante</Text>
            <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.semibold, color: colors.text.accent }}>
              {formatCurrency(item.remainingAmount)}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary }}>Parcelas</Text>
            <Text style={{ fontSize: typography.size.md, fontWeight: typography.weight.semibold, color: colors.text.primary }}>
              {item.paidInstallments}/{item.totalInstallments}
            </Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <Screen>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[6] }}>
        <View>
          <Text style={{ fontSize: typography.size.sm, color: colors.text.tertiary }}>
            Olá, {user?.name?.split(' ')[0]} 👋
          </Text>
          <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.primary }}>
            Dashboard
          </Text>
        </View>
        <TouchableOpacity
          onPress={toggleTheme}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.background.secondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={isDark ? 'sunny-outline' : 'moon-outline'}
            size={20}
            color={colors.text.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[6] }}>
        <Card style={{ flex: 1, alignItems: 'center' }} padding="md">
          <Text style={{ fontSize: typography.size['2xl'], fontWeight: typography.weight.extrabold, color: colors.text.accent }}>
            {activeCount}
          </Text>
          <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary, marginTop: 2 }}>Ativos</Text>
        </Card>
        <Card style={{ flex: 2, alignItems: 'center' }} padding="md">
          <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.extrabold, color: colors.text.primary }}>
            {formatCurrency(totalVolume)}
          </Text>
          <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary, marginTop: 2 }}>Volume total</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }} padding="md">
          <Text
            style={{
              fontSize: typography.size['2xl'],
              fontWeight: typography.weight.extrabold,
              color: overdueCount > 0 ? colors.status.overdue.text : colors.text.primary,
            }}
          >
            {overdueCount}
          </Text>
          <Text style={{ fontSize: typography.size.xs, color: colors.text.tertiary, marginTop: 2 }}>Em atraso</Text>
        </Card>
      </View>

      {/* Recent agreements */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[3] }}>
        <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary }}>
          Acordos recentes
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('AgreementList')}>
          <Text style={{ fontSize: typography.size.sm, color: colors.text.accent, fontWeight: typography.weight.semibold }}>
            Ver todos
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading && !refreshing ? (
        <Loading message="Carregando acordos..." />
      ) : (
        <FlatList
          data={agreements.slice(0, 5)}
          keyExtractor={(item) => item.id}
          renderItem={renderAgreement}
          scrollEnabled={false}
          ListEmptyComponent={
            <Card>
              <Text style={{ color: colors.text.tertiary, textAlign: 'center', padding: spacing[4] }}>
                Nenhum acordo encontrado.{'\n'}Crie o primeiro pelo botão abaixo.
              </Text>
            </Card>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.text.accent}
            />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => navigation.navigate('AgreementForm')}
        style={{
          position: 'absolute',
          bottom: spacing[6],
          right: spacing[4],
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.text.accent,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOpacity: 0.3,
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </Screen>
  );
}
