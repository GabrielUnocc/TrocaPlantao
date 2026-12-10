import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InputField } from '../atoms/InputField';
import { PrimaryButton } from '../atoms/PrimaryButton';
import { Cores } from '@/constants/cores';

// Molecule da aula de Atomic Design: dois InputField (e-mail, senha) + botão "Entrar"
type LoginFormProps = {
  onSubmit: (email: string, senha: string) => Promise<void>;
};

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      setError('Informe seu e-mail');
      return;
    }
    if (!senha) {
      setError('Informe sua senha');
      return;
    }
    setError('');
    setEnviando(true);
    try {
      await onSubmit(email.trim(), senha);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View>
      <InputField
        label="E-mail"
        value={email}
        placeholder="seu@email.com"
        onChangeText={setEmail}
        attributes={{ keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' }}
      />
      <InputField
        label="Senha"
        value={senha}
        placeholder="Sua senha"
        onChangeText={setSenha}
        attributes={{ secureTextEntry: true, onSubmitEditing: handleSubmit }}
      />
      {error ? <Text style={styles.erro}>{error}</Text> : null}
      <PrimaryButton title="Entrar" onPress={handleSubmit} loading={enviando} />
    </View>
  );
}

const styles = StyleSheet.create({
  erro: { color: Cores.perigo, marginBottom: 12, fontSize: 13 },
});
