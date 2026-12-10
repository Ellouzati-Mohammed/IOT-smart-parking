import { StyleSheet, TextInput } from 'react-native';

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <TextInput
      accessibilityLabel="Rechercher une place"
      onChangeText={onChangeText}
      placeholder="Rechercher une place (ex. P01)..."
      placeholderTextColor="#94A3B8"
      style={styles.input}
      value={value}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderRadius: 12,
    borderWidth: 1,
    color: '#0F172A',
    fontSize: 16,
    marginBottom: 16,
    padding: 12,
  },
});
