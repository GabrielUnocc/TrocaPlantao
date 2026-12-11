import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Token de acesso fica no SecureStore (aula de API: "não grave tokens em AsyncStorage").
// O SecureStore não existe no navegador; lá usamos o localStorage só para testes.
const CHAVE = 'accessToken';

export async function salvarToken(token: string) {
  if (Platform.OS === 'web') return localStorage.setItem(CHAVE, token);
  await SecureStore.setItemAsync(CHAVE, token);
}

export async function lerToken() {
  if (Platform.OS === 'web') return localStorage.getItem(CHAVE);
  return SecureStore.getItemAsync(CHAVE);
}

export async function apagarToken() {
  if (Platform.OS === 'web') return localStorage.removeItem(CHAVE);
  await SecureStore.deleteItemAsync(CHAVE);
}
