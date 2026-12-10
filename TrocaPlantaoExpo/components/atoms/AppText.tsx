import { StyleSheet, Text, TextProps } from 'react-native';
import { Cores } from '@/constants/cores';

// Atom de texto com variantes (aula de Atomic Design: "Text com variantes title, body, caption")
type Variante = 'title' | 'subtitle' | 'body' | 'caption' | 'label';

type AppTextProps = TextProps & {
  variant?: Variante;
  color?: string;
};

export function AppText({ variant = 'body', color, style, ...props }: AppTextProps) {
  return <Text style={[styles[variant], color ? { color } : null, style]} {...props} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: 'bold', color: Cores.texto },
  subtitle: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  body: { fontSize: 14, color: Cores.textoSecundario },
  caption: { fontSize: 12, color: Cores.textoFraco },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Cores.textoFraco,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
