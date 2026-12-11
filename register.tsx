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
import { InputField } from '@/components/atoms/InputField';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { EQUIPES, NIVEIS } from '@/constants/gestor-data';
import { cadastrar } from '@/services/api';

export default function RegisterScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [nivel, setNivel] = useState('');
  const [equipe, setEquipe] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleCadastro() {
    if (!nome || !matricula || !email || !senha || !confirmarSenha || !nivel || !equipe) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    setCarregando(true);
    try {
      await cadastrar({ nome, matricula, email, senha, nivel, equipe });
      Alert.alert('Sucesso', 'Cadastro realizado! Faça login para continuar.', [
        { text: 'OK', onPress: () => router.replace('/login') },
      ]);
    } catch (e) {
      Alert.alert('Não foi possível cadastrar', (e as Error).message);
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
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Criar Conta</Text>
          <Text style={styles.subtitle}>Preencha seus dados para começar</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Dados Pessoais</Text>
          <InputField
            placeholder="Nome completo"
            value={nome}
            onChangeText={setNome}
          />
          <InputField
            placeholder="Matrícula (ex: MAT-12345)"
            value={matricula}
            onChangeText={setMatricula}
            autoCapitalize="characters"
          />

          <Text style={styles.sectionLabel}>Nível</Text>
          <View style={styles.chipsRow}>
            {NIVEIS.map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.chip, nivel === n && styles.chipSelected]}
                onPress={() => setNivel(n)}>
                <Text style={[styles.chipText, nivel === n && styles.chipTextSelected]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Equipe</Text>
          <View style={styles.chipsRow}>
            {EQUIPES.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.chip, equipe === e && styles.chipSelected]}
                onPress={() => setEquipe(e)}>
                <Text style={[styles.chipText, equipe === e && styles.chipTextSelected]}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Acesso</Text>
          <InputField
            placeholder="E-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <InputField
            placeholder="Senha (mínimo 6 caracteres)"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
          <InputField
            placeholder="Confirmar senha"
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />

          <PrimaryButton title="Criar Conta" onPress={handleCadastro} carregando={carregando} />

          <TouchableOpacity style={styles.linkRow} onPress={() => router.back()}>
            <Text style={styles.linkText}>Já tem conta? </Text>
            <Text style={styles.linkAction}>Entrar</Text>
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
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  backButton: {
    marginBottom: 20,
  },
  backText: {
    color: '#2775F6',
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#596579',
  },
  card: {
    backgroundColor: '#162030',
    borderRadius: 16,
    padding: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#596579',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#596579',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipSelected: {
    backgroundColor: '#2775F6',
    borderColor: '#2775F6',
  },
  chipText: {
    color: '#596579',
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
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
