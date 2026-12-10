import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { PrimaryButton } from '../atoms/PrimaryButton';
import { Cores } from '@/constants/cores';

// Estados "loading" e "error" da aula de API (o "success" é a própria tela)
export function Carregando({ texto = 'Carregando...' }: { texto?: string }) {
  return (
    <View style={styles.centro}>
      <ActivityIndicator size="large" color={Cores.primaria} />
      <AppText style={styles.texto}>{texto}</AppText>
    </View>
  );
}

export function ErroComRetry({ mensagem, onRetry }: { mensagem: string; onRetry: () => void }) {
  return (
    <View style={styles.centro}>
      <AppText style={styles.emoji}>⚠️</AppText>
      <AppText variant="subtitle" style={styles.titulo}>
        Não foi possível carregar
      </AppText>
      <AppText style={styles.texto}>{mensagem}</AppText>
      <View style={styles.botao}>
        <PrimaryButton title="Tentar novamente" onPress={onRetry} />
      </View>
    </View>
  );
}

export function ListaVazia({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <View style={styles.vazio}>
      <AppText variant="subtitle">{titulo}</AppText>
      {subtitulo ? <AppText style={styles.texto}>{subtitulo}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  vazio: { alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
  emoji: { fontSize: 36, marginBottom: 8 },
  titulo: { marginBottom: 6 },
  texto: { textAlign: 'center', marginTop: 8 },
  botao: { marginTop: 20, alignSelf: 'stretch' },
});
