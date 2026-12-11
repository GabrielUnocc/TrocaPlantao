import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LoginForm } from '@/components/molecules/LoginForm';
import { OfflineBanner } from '@/components/molecules/OfflineBanner';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';
import { mensagemDeErro } from '@/services/api';

export default function LoginScreen() {
  const router = useRouter();
  const { entrar } = useAuth();

  async function handleLogin(email: string, senha: string) {
    try {
      const usuario = await entrar(email, senha);
      // Igual à aula: após "entrar", troca a pilha para as abas
      router.replace(usuario.perfil === 'gestor' ? '/gestor' : '/(tabs)');
    } catch (e) {
      throw new Error(mensagemDeErro(e));
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <OfflineBanner />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🔄</Text>
          </View>
          <Text style={styles.logoTitle}>TrocaPlantão</Text>
          <Text style={styles.logoSubtitle}>Troque plantões com a sua equipe</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Entrar</Text>
          <LoginForm onSubmit={handleLogin} />

          <Pressable style={styles.linkRow} onPress={() => router.push('/register')}>
            <Text style={styles.linkText}>Não tem conta? </Text>
            <Text style={styles.linkAction}>Cadastre-se</Text>
          </Pressable>
        </View>

        <Text style={styles.dica}>
          Demonstração — colaborador: atendente@trocaplantao.com / 123456{'\n'}
          Gestor: gestor@trocaplantao.com / gestor123
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.fundo },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoArea: { alignItems: 'center', marginBottom: 32 },
  logoIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Cores.superficie,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoEmoji: { fontSize: 36 },
  logoTitle: { fontSize: 28, fontWeight: 'bold', color: Cores.texto, marginBottom: 6 },
  logoSubtitle: { fontSize: 14, color: Cores.textoFraco },
  card: { backgroundColor: Cores.superficie, borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: Cores.texto, marginBottom: 20 },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  linkText: { color: Cores.textoFraco, fontSize: 14 },
  linkAction: { color: Cores.primaria, fontSize: 14, fontWeight: 'bold' },
  dica: { color: Cores.textoFraco, fontSize: 12, textAlign: 'center', marginTop: 20, lineHeight: 18 },
});
