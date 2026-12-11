import { EventoHistorico, StatusTroca } from '@/types/troca';
import { Cores } from './cores';

export const STATUS_TROCA: Record<StatusTroca, { label: string; cor: string; fundo: string }> = {
  aberta: { label: 'Aberta', cor: Cores.primaria, fundo: '#16243A' },
  aguardando_gestor: { label: 'Aguardando gestor', cor: Cores.alerta, fundo: '#2A2010' },
  aprovada: { label: 'Aprovada', cor: Cores.sucesso, fundo: '#162A18' },
  aprovada_com_ressalvas: { label: 'Aprovada c/ ressalvas', cor: '#8BC34A', fundo: '#1E2A12' },
  reprovada: { label: 'Reprovada', cor: Cores.perigo, fundo: '#2A1616' },
  cancelada: { label: 'Cancelada', cor: Cores.textoFraco, fundo: '#1E2430' },
};

export const ACAO_HISTORICO: Record<EventoHistorico['acao'], string> = {
  criada: 'Solicitou a troca',
  aceita: 'Aceitou cobrir o plantão',
  desistencia: 'Desistiu de cobrir o plantão',
  cancelada: 'Cancelou a troca',
  aprovada: 'Aprovou a troca',
  aprovada_com_ressalvas: 'Aprovou com ressalvas',
  reprovada: 'Reprovou a troca',
};

export const NIVEIS = ['N1', 'N2', 'N3', 'Líder'];
