import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Cores } from '@/constants/cores';

// Mesma assinatura da aula "Hooks, Formulários e Listas":
// label + value + placeholder + onChangeText + attributes (props extras do TextInput).
// Acrescentamos `error` para mostrar a validação embaixo do campo.
type InputFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  onChangeText: (text: string) => void;
  error?: string;
  attributes?: React.ComponentProps<typeof TextInput>;
};

export function InputField({ label, value, placeholder, onChangeText, error, attributes }: InputFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={value}
        placeholder={placeholder}
        onChangeText={onChangeText}
        placeholderTextColor={Cores.textoFraco}
        {...attributes}
        style={[styles.input, error ? styles.inputErro : null, attributes?.style]}
      />

      {error ? <Text style={styles.erro}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: { fontSize: 13, color: Cores.textoSecundario, marginBottom: 6, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 10,
    padding: 13,
    color: Cores.texto,
    backgroundColor: Cores.fundo,
    fontSize: 15,
  },
  inputErro: { borderColor: Cores.perigo },
  erro: { color: Cores.perigo, fontSize: 12, marginTop: 4 },
});
