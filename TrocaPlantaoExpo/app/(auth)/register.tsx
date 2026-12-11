import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CadastroForm } from '@/components/molecules/CadastroForm';
import { Cores } from '@/constants/cores';
import { cadastrar } from '@/services/authApi';
import { CadastroDados } from '@/types/usuario';
import { avisar } from '@/utils/dialogos';

export default function RegisterScreen() {
  const router = useRouter();

  async function handleCadastro(dados: CadastroDados) {
    await cadastrar(dados);
    avisar('Conta criada', 'Cadastro realizado! Faça login para continuar.');
    router.replace('/login');
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Voltar</Text>
          </Pressable>
          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>Cadastro de colaborador</Text>
        </View>

        <View style={styles.card}>
          <CadastroForm onSubmit={handleCadastro} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.fundo },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 56 },
  header: { marginBottom: 24 },
  backButton: { marginBottom: 20 },
  backText: { color: Cores.primaria, fontSize: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: Cores.texto, marginBottom: 6 },
  subtitle: { fontSize: 14, color: Cores.textoFraco },
  card: { backgroundColor: Cores.superficie, borderRadius: 16, padding: 24 },
});
