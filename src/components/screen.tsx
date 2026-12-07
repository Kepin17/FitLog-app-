import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackgroundGradient, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Screen({ scroll, tabbed, style, children, ...rest }: ViewProps & { scroll?: boolean; tabbed?: boolean }) {
  const theme = useTheme();
  const inner = { paddingHorizontal: Spacing.four, paddingTop: Spacing.three, paddingBottom: tabbed ? 110 : Spacing.four, gap: Spacing.three, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' } as const;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style="light" />
      <LinearGradient colors={BackgroundGradient} start={{ x: 0, y: 0.1 }} end={{ x: 1, y: 0.9 }} style={StyleSheet.absoluteFill} />
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, { flexGrow: 1 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner, style]} {...rest}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}
