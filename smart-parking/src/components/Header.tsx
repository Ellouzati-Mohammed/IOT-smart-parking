import { StyleSheet, Text, View } from 'react-native';

export function Header() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Parking</Text>
      <Text style={styles.subtitle}>Gérez vos places de stationnement</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  title: { color: '#032B59', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: '#64748B', fontSize: 14, marginTop: 4 },
});
