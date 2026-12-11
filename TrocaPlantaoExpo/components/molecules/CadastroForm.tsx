import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chip } from '../atoms/Chip';
import { InputField } from '../atoms/InputField';
import { PrimaryButton } from '../atoms/PrimaryButton';
import { Cores } from '@/constants/cores';
import { NIVEIS } from '@/constants/status';
import { mensagemDeErro } from '@/services/api';
import { listarEquipes } from '@/services/authApi';
import { CadastroDados } from '@/types/usuario';

// Equivalente ao UserForm da aula: cada campo é um estado (useState) e o submit valida
type CadastroFormProps = {
  onSubmit: (dados: CadastroDados) => Promise<void>;
};

export function CadastroForm({ onSubmit }: CadastroFormProps) {
  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [equipe, setEquipe] = useState('');
  const [nivel, setNivel] = useState('');
  const [equipes, setEquipes] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // useEffect com [] → executa uma vez, ao montar: busca as equipes na API
  useEffect(() => {
    listarEquipes()
      .then(setEquipes)
      .catch((e) => setError(mensagemDeErro(e)));
  }, []);

  async function handleSubmit() {
    if (!nome.trim()) return setError('Informe seu nome');
    if (!matricula.trim()) return setError('Informe sua matrícula');
    if (!email.trim()) return setError('Informe seu e-mail');
    if (senha.length < 6) return setError('A senha precisa ter pelo menos 6 caracteres');
    if (senha !== confirmarSenha) return setError('As senhas não coincidem');
    if (!equipe) return setError('Escolha sua equipe');
    if (!nivel) return setError('Escolha seu nível');
    setError('');
    setEnviando(true);
    try {
      await onSubmit({ nome: nome.trim(), matricula: matricula.trim(), email: email.trim(), senha, equipe, nivel });
    } catch (e) {
      setError(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View>
      <Text style={styles.secao}>Dados pessoais</Text>
      <InputField label="Nome completo*" value={nome} onChangeText={setNome} placeholder="Seu nome" />
      <InputField
        label="Matrícula*"
        value={matricula}
        onChangeText={setMatricula}
        placeholder="MAT-12345"
        attributes={{ autoCapitalize: 'characters' }}
      />

      <Text style={styles.label}>Equipe*</Text>
      <View style={styles.chips}>
        {equipes.map((e) => (
          <Chip key={e} label={e} selected={equipe === e} onPress={() => setEquipe(e)} />
        ))}
      </View>

      <Text style={styles.label}>Nível*</Text>
      <View style={styles.chips}>
        {NIVEIS.map((n) => (
          <Chip key={n} label={n} selected={nivel === n} onPress={() => setNivel(n)} />
        ))}
      </View>

      <Text style={styles.secao}>Acesso</Text>
      <InputField
        label="E-mail*"
        value={email}
        onChangeText={setEmail}
        placeholder="seu@email.com"
        attributes={{ keyboardType: 'email-address', autoCapitalize: 'none' }}
      />
      <InputField label="Senha*" value={senha} onChangeText={setSenha} attributes={{ secureTextEntry: true }} />
      <InputField
        label="Confirmar senha*"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        attributes={{ secureTextEntry: true }}
      />

      {error ? <Text style={styles.erro}>{error}</Text> : null}
      <PrimaryButton title="Criar conta" onPress={handleSubmit} loading={enviando} />
    </View>
  );
}

const styles = StyleSheet.create({
  secao: {
    fontSize: 12,
    fontWeight: '600',
    color: Cores.textoFraco,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 4,
  },
  label: { fontSize: 13, color: Cores.textoSecundario, marginBottom: 8, fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  erro: { color: Cores.perigo, marginBottom: 12, fontSize: 13 },
});
