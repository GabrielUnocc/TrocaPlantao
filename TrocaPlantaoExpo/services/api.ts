import axios, { AxiosError } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Endereço do backend:
// 1. EXPO_PUBLIC_API_URL (obrigatório no APK, ex.: http://192.168.0.10:3333)
// 2. Em desenvolvimento, o mesmo IP do computador que roda o `npx expo start`
// 3. Emulador Android → 10.0.2.2 ; navegador → localhost
function descobrirBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && Platform.OS !== 'web') return `http://${host}:3333`;
  if (Platform.OS === 'android') return 'http://10.0.2.2:3333';
  return 'http://localhost:3333';
}

export const API_URL = descobrirBaseUrl();

export const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
});

export function definirToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Mensagem amigável para mostrar à pessoa usuária (boas práticas da aula)
export function mensagemDeErro(erro: unknown) {
  if (erro instanceof AxiosError) {
    const doServidor = (erro.response?.data as { erro?: string } | undefined)?.erro;
    if (doServidor) return doServidor;
    if (erro.code === 'ECONNABORTED') return 'O servidor demorou para responder. Tente novamente.';
    if (!erro.response) return `Não foi possível conectar ao servidor (${API_URL}).`;
    return `Falha HTTP: ${erro.response.status}`;
  }
  if (erro instanceof Error) return erro.message;
  return 'Erro inesperado.';
}

export function ehErroDeSessao(erro: unknown) {
  return erro instanceof AxiosError && erro.response?.status === 401;
}
