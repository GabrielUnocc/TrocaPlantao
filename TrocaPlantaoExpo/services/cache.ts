import AsyncStorage from '@react-native-async-storage/async-storage';
import { AxiosError } from 'axios';

// "API com cache local e fallback" (aula de API): se a chamada falhar por falta de rede,
// devolvemos a última resposta salva no AsyncStorage.
export async function comCache<T>(chave: string, buscar: () => Promise<T>): Promise<T> {
  try {
    const dados = await buscar();
    await AsyncStorage.setItem(chave, JSON.stringify(dados));
    return dados;
  } catch (erro) {
    // Erro respondido pelo servidor (401, 403, 409...) não é falta de rede: repassa
    if (erro instanceof AxiosError && erro.response) throw erro;
    const salvo = await AsyncStorage.getItem(chave);
    if (salvo) return JSON.parse(salvo) as T;
    throw erro;
  }
}

export async function limparCache() {
  const chaves = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(chaves.filter((c) => c.startsWith('cache:')));
}
