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
  bloqueio?: string | null; // colaborador: motivo de não poder cobrir (regras de jornada)
  bloqueioAprovacao?: string | null; // gestor: motivo de a aprovação violar a escala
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
  origem: 'automatica' | 'gestor';
  colaborador: UsuarioResumo;
  cobrindo: UsuarioResumo | null;
  emTroca: boolean;
  podeRemover: boolean;
};

// Turnos da escala 12x36 (iguais aos do backend)
export const TURNOS = ['07:00 – 19:00', '19:00 – 07:00'] as const;
export type Turno = (typeof TURNOS)[number];

export type Candidato = UsuarioResumo & { bloqueio: string | null };
