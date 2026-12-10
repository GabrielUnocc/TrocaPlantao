import { Pressable, StyleSheet, Text } from 'react-native';
import { Cores } from '@/constants/cores';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
};

export function Chip({ label, selected, onPress, disabled }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.chip, selected && styles.selecionado, disabled && styles.desabilitado]}>
      <Text style={[styles.texto, selected && styles.textoSelecionado]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  selecionado: { backgroundColor: Cores.primaria, borderColor: Cores.primaria },
  desabilitado: { opacity: 0.4 },
  texto: { color: Cores.textoSecundario, fontSize: 13 },
  textoSelecionado: { color: Cores.texto, fontWeight: '600' },
});
