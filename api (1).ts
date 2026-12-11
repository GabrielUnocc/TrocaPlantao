import { API_URL } from '@/constants/api';
import { Atendente, StatusAtendente, Troca, Usuario } from '@/constants/gestor-data';

// funcao base: faz a requisicao e devolve o JSON (ou lanca o erro que a API mandou)
async function requisicao(caminho: string, metodo = 'GET', corpo?: object) {
  let resposta: Response;
  try {
    resposta = await fetch(API_URL + caminho, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet.');
  }

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(dados?.erro || 'Erro inesperado no servidor');
  }
  return dados;
}

// ---------- usuarios ----------

export function login(email: string, senha: string): Promise<Usuario> {
  return requisicao('/auth/login', 'POST', { email, senha });
}

export function cadastrar(dados: {
  nome: string;
  matricula: string;
  email: string;
  senha: string;
  nivel: string;
  equipe: string;
}): Promise<Usuario> {
  return requisicao('/auth/cadastro', 'POST', dados);
}

export function listarAtendentes(): Promise<Atendente[]> {
  return requisicao('/usuarios');
}

export function alterarSituacao(
  matricula: string,
  status: StatusAtendente,
  retornoEm?: string
): Promise<Atendente> {
  return requisicao(`/usuarios/${matricula}/situacao`, 'PATCH', { status, retornoEm });
}

// ---------- trocas ----------

export function listarTrocas(): Promise<Troca[]> {
  return requisicao('/trocas');
}

export function criarTroca(dados: {
  solicitanteId: number;
  equipe: string;
  nivel: string;
  dataTurno: string;
  turno: string;
  dataDesejada: string;
  observacao?: string;
}): Promise<Troca> {
  return requisicao('/trocas', 'POST', dados);
}

export function solicitarTroca(id: string, substitutoId: number): Promise<Troca> {
  return requisicao(`/trocas/${id}/solicitar`, 'PATCH', { substitutoId });
}

export function confirmarProposta(id: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/confirmar`, 'PATCH');
}

export function recusarProposta(id: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/recusar-proposta`, 'PATCH');
}

export function cancelarTroca(id: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/cancelar`, 'PATCH');
}

export function aprovarTroca(id: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/aprovar`, 'PATCH');
}

export function recusarTroca(id: string, motivo: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/recusar`, 'PATCH', { motivo });
}

export function desfazerDecisao(id: string): Promise<Troca> {
  return requisicao(`/trocas/${id}/desfazer`, 'PATCH');
}

// ---------- configuracao ----------

export async function buscarLimiteMensal(): Promise<number> {
  const dados = await requisicao('/config');
  return dados.limiteMensal;
}

export async function salvarLimiteMensal(limite: number): Promise<number> {
  const dados = await requisicao('/config', 'PUT', { limiteMensal: limite });
  return dados.limiteMensal;
}
