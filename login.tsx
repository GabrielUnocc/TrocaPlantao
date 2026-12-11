import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LoginForm } from '@/components/molecules/LoginForm';
import { useSessao } from '@/hooks/use-sessao';
import { login } from '@/services/api';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { entrar } = useSessao();

  async function handleLogin() {
    if (!email || !senha) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      const usuario = await login(email, senha);
      entrar(usuario);
      setSenha('');
      // cada perfil vai para a sua area
      router.replace(usuario.perfil === 'gestor' ? '/gestor' : '/(tabs)');
    } catch (e) {
      Alert.alert('Não foi possível entrar', (e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🔄</Text>
          </View>
          <Text style={styles.logoTitle}>TrocaPlantão</Text>
          <Text style={styles.logoSubtitle}>Troque plantões com facilidade</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Entrar</Text>
          <LoginForm
            email={email}
            senha={senha}
            onChangeEmail={setEmail}
            onChangeSenha={setSenha}
            onSubmit={handleLogin}
            carregando={carregando}
          />
          {carregando && (
            <Text style={styles.aviso}>
              Conectando ao servidor... o primeiro acesso do dia pode levar até 1 minuto.
            </Text>
          )}

          <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/register')}>
            <Text style={styles.linkText}>Não tem conta? </Text>
            <Text style={styles.linkAction}>Cadastre-se</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1923',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#162030',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 36,
  },
  logoTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  logoSubtitle: {
    fontSize: 14,
    color: '#596579',
  },
  card: {
    backgroundColor: '#162030',
    borderRadius: 16,
    padding: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  aviso: {
    color: '#AABBC9',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  linkText: {
    color: '#596579',
    fontSize: 14,
  },
  linkAction: {
    color: '#2775F6',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
