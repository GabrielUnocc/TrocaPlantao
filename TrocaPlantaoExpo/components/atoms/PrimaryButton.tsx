import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Cores } from '@/constants/cores';

// Atom de botão da aula (title + onPress), com variantes e estado de carregamento
type Variante = 'primary' | 'secondary' | 'danger' | 'success';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  variant?: Variante;
  loading?: boolean;
  disabled?: boolean;
};

const CORES: Record<Variante, { fundo: string; texto: string; borda: string }> = {
  primary: { fundo: Cores.primaria, texto: Cores.texto, borda: Cores.primaria },
  secondary: { fundo: 'transparent', texto: Cores.textoSecundario, borda: Cores.borda },
  danger: { fundo: '#2A1616', texto: Cores.perigo, borda: '#4A2020' },
  success: { fundo: Cores.sucesso, texto: Cores.texto, borda: Cores.sucesso },
};

export function PrimaryButton({ title, onPress, variant = 'primary', loading, disabled }: PrimaryButtonProps) {
  const cor = CORES[variant];
  const inativo = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: cor.fundo, borderColor: cor.borda },
        pressed && styles.pressionado,
        inativo && styles.inativo,
      ]}>
      {loading ? (
        <ActivityIndicator color={cor.texto} />
      ) : (
        <Text style={[styles.texto, { color: cor.texto }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  texto: { fontWeight: 'bold', fontSize: 15, textAlign: 'center' },
  pressionado: { opacity: 0.8 },
  inativo: { opacity: 0.5 },
});
