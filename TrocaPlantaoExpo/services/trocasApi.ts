import {
  Candidato,
  DecisaoGestor,
  Dashboard,
  ItemEscala,
  MeuPlantao,
  StatusTroca,
  Troca,
  Turno,
} from '@/types/troca';
import { api } from './api';
import { comCache } from './cache';

// ---- Colaborador ----

export function listarTrocasDisponiveis(): Promise<Troca[]> {
  return comCache('cache:trocas-disponiveis', async () => {
    const response = await api.get<Troca[]>('/trocas', { params: { escopo: 'disponiveis' } });
    return response.data;
  });
}

export function listarMinhasTrocas(): Promise<Troca[]> {
  return comCache('cache:minhas-trocas', async () => {
    const response = await api.get<Troca[]>('/trocas', { params: { escopo: 'minhas' } });
    return response.data;
  });
}

export async function listarMeusPlantoes(): Promise<MeuPlantao[]> {
  const response = await api.get<MeuPlantao[]>('/plantoes/meus');
  return response.data;
}

export async function buscarTroca(id: string): Promise<Troca> {
  const response = await api.get<Troca>(`/trocas/${id}`);
  return response.data;
}

export async function criarTroca(plantaoId: string, observacao: string): Promise<Troca> {
  const response = await api.post<Troca>('/trocas', { plantaoId, observacao });
  return response.data;
}

export async function aceitarTroca(id: string): Promise<Troca> {
  const response = await api.post<Troca>(`/trocas/${id}/aceitar`);
  return response.data;
}

// Serve tanto para o solicitante cancelar quanto para quem aceitou desistir
export async function cancelarTroca(id: string): Promise<Troca> {
  const response = await api.post<Troca>(`/trocas/${id}/cancelar`);
  return response.data;
}

// ---- Gestor ----

export function listarTodasTrocas(status?: StatusTroca): Promise<Troca[]> {
  return comCache(`cache:gestor-trocas-${status ?? 'todas'}`, async () => {
    const response = await api.get<Troca[]>('/trocas', { params: status ? { status } : {} });
    return response.data;
  });
}

export async function decidirTroca(id: string, decisao: DecisaoGestor, comentario: string): Promise<Troca> {
  const response = await api.post<Troca>(`/trocas/${id}/decisao`, { decisao, comentario });
  return response.data;
}

export function buscarDashboard(): Promise<Dashboard> {
  return comCache('cache:dashboard', async () => {
    const response = await api.get<Dashboard>('/gestor/dashboard');
    return response.data;
  });
}

export async function buscarEscala(data: string): Promise<ItemEscala[]> {
  const response = await api.get<ItemEscala[]>('/escala', { params: { data } });
  return response.data;
}

// Gestão da escala pelo gestor (RN19 e RN20)
export async function buscarCandidatos(data: string, turno: Turno): Promise<Candidato[]> {
  const response = await api.get<Candidato[]>('/escala/candidatos', { params: { data, turno } });
  return response.data;
}

export async function escalarColaborador(usuarioId: string, data: string, turno: Turno) {
  const response = await api.post('/escala', { usuarioId, data, turno });
  return response.data;
}

export async function removerPlantao(plantaoId: string, motivo?: string) {
  await api.delete(`/escala/${plantaoId}`, { params: { motivo } });
}
