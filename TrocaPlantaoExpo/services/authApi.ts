import { CadastroDados, LoginResposta, Usuario } from '@/types/usuario';
import { api } from './api';

export async function login(email: string, senha: string): Promise<LoginResposta> {
  const response = await api.post<LoginResposta>('/auth/login', { email, senha });
  return response.data;
}

export async function cadastrar(dados: CadastroDados): Promise<Usuario> {
  const response = await api.post<Usuario>('/auth/register', dados);
  return response.data;
}

export async function buscarUsuarioLogado(): Promise<Usuario> {
  const response = await api.get<Usuario>('/me');
  return response.data;
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function listarEquipes(): Promise<string[]> {
  const response = await api.get<string[]>('/equipes');
  return response.data;
}
