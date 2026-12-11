import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../atoms/AppText';
import { IconSymbol } from '../ui/icon-symbol';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';
import { confirmar } from '@/utils/dialogos';

// Organism da aula de Atomic Design: título do app + ação à direita (aqui, "Sair")
type TopBarProps = {
  titulo: string;
  subtitulo?: string;
};

export function TopBar({ titulo, subtitulo }: TopBarProps) {
  const { sair } = useAuth();
  const router = useRouter();

  async function handleSair() {
    if (await confirmar('Sair', 'Deseja sair da sua conta?', 'Sair')) {
      await sair();
      router.replace('/login');
    }
  }

  return (
    <View style={styles.barra}>
      <View style={styles.textos}>
        {subtitulo ? <AppText variant="caption">{subtitulo}</AppText> : null}
        <AppText variant="title">{titulo}</AppText>
      </View>
      <Pressable onPress={handleSair} hitSlop={10} style={styles.sair} accessibilityLabel="Sair">
        <IconSymbol name="rectangle.portrait.and.arrow.right" size={22} color={Cores.perigo} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  textos: { flex: 1 },
  sair: { padding: 6 },
});
