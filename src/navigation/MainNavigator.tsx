import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { DashboardScreen } from '../features/dashboard/screens/DashboardScreen';
import { AgreementListScreen } from '../features/agreements/screens/AgreementListScreen';
import { AgreementDetailScreen } from '../features/agreements/screens/AgreementDetailScreen';
import { AgreementFormScreen } from '../features/agreements/screens/AgreementFormScreen';
import { AgreementSummaryScreen } from '../features/agreements/screens/AgreementSummaryScreen';
import { PaymentUpdateScreen } from '../features/agreements/screens/PaymentUpdateScreen';
import { ProfileScreen } from '../features/auth/screens/ProfileScreen';
import { useTheme } from '../hooks/useTheme';
import { MainTabParamList, AgreementsStackParamList } from '../types/navigation.types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const AgreementsStack = createNativeStackNavigator<AgreementsStackParamList>();

function AgreementsNavigator() {
  const { theme } = useTheme();
  const { colors, typography } = theme;

  return (
    <AgreementsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerTintColor: colors.text.primary,
        headerTitleStyle: { fontWeight: typography.weight.bold },
        headerBackTitle: 'Voltar',
      }}
    >
      <AgreementsStack.Screen
        name="AgreementList"
        component={AgreementListScreen}
        options={{ headerShown: false }}
      />
      <AgreementsStack.Screen
        name="AgreementDetail"
        component={AgreementDetailScreen}
        options={{ title: 'Detalhes do Acordo' }}
      />
      <AgreementsStack.Screen
        name="AgreementForm"
        component={AgreementFormScreen}
        options={{ title: 'Novo Acordo' }}
      />
      <AgreementsStack.Screen
        name="AgreementSummary"
        component={AgreementSummaryScreen}
        options={{ title: 'Resumo' }}
      />
      <AgreementsStack.Screen
        name="PaymentUpdate"
        component={PaymentUpdateScreen}
        options={{ title: 'Registrar Pagamento' }}
      />
    </AgreementsStack.Navigator>
  );
}

export function MainNavigator() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar.background,
          borderTopColor: colors.tabBar.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.tabBar.active,
        tabBarInactiveTintColor: colors.tabBar.inactive,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
            Dashboard: { active: 'home', inactive: 'home-outline' },
            Agreements: { active: 'document-text', inactive: 'document-text-outline' },
            Profile: { active: 'person', inactive: 'person-outline' },
          };
          const icon = icons[route.name];
          return <Ionicons name={focused ? icon.active : icon.inactive} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Início' }} />
      <Tab.Screen name="Agreements" component={AgreementsNavigator} options={{ title: 'Acordos' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
