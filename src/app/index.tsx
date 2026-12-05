import { StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Index() {
  const dark = useColorScheme() === 'dark';
  const backgroundColor = dark ? '#101d1a' : '#f2f6f1';
  const titleColor = dark ? '#eff8f2' : '#15362c';
  const descriptionColor = dark ? '#b0c5ba' : '#486457';

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor }]}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, { color: titleColor }]}>
          Debt Ledger
        </Text>
        <Text style={[styles.description, { color: descriptionColor }]}>
          Manage clients, debts, and payments.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    fontSize: 17,
    textAlign: 'center',
  },
});
