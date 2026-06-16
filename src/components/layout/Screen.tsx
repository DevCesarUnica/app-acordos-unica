import React from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ViewStyle,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useTheme';

interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function Screen({
  children,
  scrollable = false,
  keyboardAvoiding = false,
  style,
  contentStyle,
  onRefresh,
  isRefreshing = false,
}: ScreenProps) {
  const { theme, isDark } = useTheme();
  const { colors, spacing } = theme;

  const backgroundColor = colors.background.primary;

  const content = scrollable ? (
    <ScrollView
      contentContainerStyle={[
        { flexGrow: 1, padding: spacing[4] },
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh
          ? <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={colors.text.accent}
              colors={[colors.text.accent]}
            />
          : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, padding: spacing[4] }, contentStyle]}>
      {children}
    </View>
  );

  const wrapped = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  ) : content;

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor }, style]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundColor}
      />
      {wrapped}
    </SafeAreaView>
  );
}
