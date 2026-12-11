// tipos, cores de status e funcoes de data usadas no app

export type StatusAprovacao = 'pendente' | 'aprovada' | 'recusada';

export type StatusAtendente = 'ativo' | 'ferias' | 'afastado';

export type StatusTroca = 'aberta' | 'negociacao' | 'pendente' | 'aprovada' | 'recusada' | 'cancelada';

// troca como vem da API
export type Troca = {
  id: string;
  solicitanteId: number;
  solicitante: string;
  matriculaSolicitante: string;
  substitutoId: number | null;
  substituto: string;
  matriculaSubstituto: string;
  nivel: string;
  equipe: string;
  dataTurno: string;
  turno: string;
  dataDesejada: string;
  turnoDesejado: string;
  observacao?: string;
  status: StatusTroca;
  motivoRecusa?: string;
  solicitadaEm: string;
  decididaEm?: string;
};

export type Usuario = {
  id: number;
  nome: string;
  matricula: string;
  email: string;
  perfil: 'atendente' | 'gestor';
  nivel: string;
  equipe: string;
};

export type TrocaAprovacao = {
  id: string;
  solicitante: string;
  matriculaSolicitante: string;
  substituto: string;
  matriculaSubstituto: string;
  nivel: string;
  equipe: string;
  dataTurno: string;
  turno: string;
  dataDesejada: string;
  turnoDesejado: string;
  solicitadaEm: string;
  status: StatusAprovacao;
  decididaEm?: string;
  motivoRecusa?: string;
};

export type Atendente = {
  id: number;
  matricula: string;
  nome: string;
  nivel: string;
  equipe: string;
  status: StatusAtendente;
  // data prevista de volta (ferias ou afastado)
  retornoEm?: string;
  // trocas do mes que nao estao na lista
  trocasAnteriores: number;
};

export const STATUS_CONFIG: Record<StatusAprovacao, { label: string; color: string; bg: string }> = {
  pendente: { label: 'Pendente', color: '#F5A623', bg: '#2A2010' },
  aprovada: { label: 'Aprovada', color: '#4CAF50', bg: '#162A18' },
  recusada: { label: 'Recusada', color: '#F44336', bg: '#2A1616' },
};

export const STATUS_ATENDENTE_CONFIG: Record<StatusAtendente, { label: string; color: string; bg: string }> = {
  ativo: { label: 'Ativo', color: '#4CAF50', bg: '#162A18' },
  ferias: { label: 'Férias', color: '#2775F6', bg: '#1E2A38' },
  afastado: { label: 'Afastado', color: '#F44336', bg: '#2A1616' },
};

export const MOTIVOS_RECUSA = [
  'Cobertura insuficiente no turno',
  'Substituto sem o nível exigido',
  'Limite mensal de trocas atingido',
  'Período de alta demanda',
];

export const NIVEIS = ['N1', 'N2', 'N3', 'Líder'];

export const EQUIPES = ['Suporte TI', 'Atendimento ao Cliente', 'Infraestrutura'];

// retorna a data de hoje + n dias
export function daqui(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return formatarData(d);
}

export function formatarData(d: Date) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function parseData(data: string) {
  const [dd, mm, yyyy] = data.split('/').map(Number);
  return new Date(yyyy, mm - 1, dd);
}

export function dataValida(data: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data)) return false;
  const d = parseData(data);
  const [dd, mm] = data.split('/').map(Number);
  return d.getDate() === dd && d.getMonth() + 1 === mm;
}

// mascara dd/mm/aaaa
export function mascaraData(texto: string) {
  const n = texto.replace(/\D/g, '').slice(0, 8);
  if (n.length <= 2) return n;
  if (n.length <= 4) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
}

export function diasAte(data: string) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((parseData(data).getTime() - hoje.getTime()) / 86400000);
}
