import { UsuarioResumo } from './usuario';

export type StatusTroca =
  | 'aberta'
  | 'aguardando_gestor'
  | 'aprovada'
  | 'aprovada_com_ressalvas'
  | 'reprovada'
  | 'cancelada';

export type DecisaoGestor = 'aprovada' | 'aprovada_com_ressalvas' | 'reprovada';

export type Plantao = {
  id: string;
  data: string; // AAAA-MM-DD
  turno: string;
};

export type MeuPlantao = Plantao & {
  usuarioId: string;
  emTroca: boolean;
};

export type EventoHistorico = {
  em: string; // data/hora ISO
  por: string;
  acao: 'criada' | 'aceita' | 'desistencia' | 'cancelada' | DecisaoGestor;
  detalhe?: string;
};

export type Troca = {
  id: string;
  status: StatusTroca;
  observacao: string;
  parecerGestor: string | null;
  criadaEm: string;
  plantao: Plantao;
  solicitante: UsuarioResumo;
  aceitante: UsuarioResumo | null;
  historico: EventoHistorico[];
  voceJaTrabalha?: boolean; // só nas listas do colaborador
};

export type Dashboard = {
  total: number;
  porStatus: Record<StatusTroca, number>;
  taxaAprovacao: number;
  porEquipe: {
    equipe: string;
    total: number;
    pendentes: number;
    aprovadas: number;
    reprovadas: number;
  }[];
  proximasPendentes: Troca[];
  colaboradores: number;
  escaladosHoje: number;
};

export type ItemEscala = {
  plantaoId: string;
  data: string;
  turno: string;
  colaborador: UsuarioResumo;
  cobrindo: UsuarioResumo | null;
};
