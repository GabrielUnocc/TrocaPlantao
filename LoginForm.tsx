import { View } from 'react-native';
import { InputField } from '../atoms/InputField';
import { PrimaryButton } from '../atoms/PrimaryButton';

type Props = {
  email: string;
  senha: string;
  onChangeEmail: (texto: string) => void;
  onChangeSenha: (texto: string) => void;
  onSubmit: () => void;
  carregando?: boolean;
};

// molecula: junta os atoms de campo e botao no formulario de login
export function LoginForm({
  email,
  senha,
  onChangeEmail,
  onChangeSenha,
  onSubmit,
  carregando,
}: Props) {
  return (
    <View>
      <InputField
        placeholder="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={onChangeEmail}
      />
      <InputField
        placeholder="Senha"
        secureTextEntry
        value={senha}
        onChangeText={onChangeSenha}
      />
      <PrimaryButton title="Entrar" onPress={onSubmit} carregando={carregando} />
    </View>
  );
}
