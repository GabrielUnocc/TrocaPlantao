import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  Atendente,
  StatusAtendente,
  Troca,
  TrocaAprovacao,
  diasAte,
} from '@/constants/gestor-data';
import * as api from '@/services/api';

type GestorContextValue = {
  trocas: TrocaAprovacao[];
  atendentes: Atendente[];
  limiteMensal: number;
  carregando: boolean;
  recarregar: () => Promise<void>;
  setLimiteMensal: (limite: number) => void;
  aprovar: (ids: string[]) => Promise<void>;
  recusar: (id: string, motivo: string) => Promise<void>;
  desfazer: (id: string) => Promise<void>;
  alterarSituacao: (matricula: string, status: StatusAtendente, retornoEm?: string) => Promise<boolean>;
};

const GestorContext = createContext<GestorContextValue | null>(null);

// o gestor so ve as trocas que ja chegaram ate ele
function trocasDoGestor(lista: Troca[]) {
  return lista.filter(
    (t) => t.status === 'pendente' || t.status === 'aprovada' || t.status === 'recusada'
  ) as TrocaAprovacao[];
}

function mostrarErro(e: unknown) {
  Alert.alert('Erro', (e as Error).message);
}

export function GestorProvider({ children }: { children: ReactNode }) {
  const [trocas, setTrocas] = useState<TrocaAprovacao[]>([]);
  const [atendentes, setAtendentes] = useState<Atendente[]>([]);
  const [limiteMensal, setLimite] = useState(3);
  const [carregando, setCarregando] = useState(true);

  async function recarregar() {
    try {
      const [listaTrocas, listaAtendentes, limite] = await Promise.all([
        api.listarTrocas(),
        api.listarAtendentes(),
        api.buscarLimiteMensal(),
      ]);
      setTrocas(trocasDoGestor(listaTrocas));
      setAtendentes(listaAtendentes);
      setLimite(limite);
    } catch (e) {
      mostrarErro(e);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    recarregar();
  }, []);

  // troca uma troca da lista pela versao nova que a API devolveu
  function atualizarNaLista(nova: Troca) {
    setTrocas((atual) => atual.map((t) => (t.id === nova.id ? (nova as TrocaAprovacao) : t)));
  }

  async function aprovar(ids: string[]) {
    try {
      for (const id of ids) {
        atualizarNaLista(await api.aprovarTroca(id));
      }
    } catch (e) {
      mostrarErro(e);
    }
  }

  async function recusar(id: string, motivo: string) {
    try {
      atualizarNaLista(await api.recusarTroca(id, motivo));
    } catch (e) {
      mostrarErro(e);
    }
  }

  async function desfazer(id: string) {
    try {
      atualizarNaLista(await api.desfazerDecisao(id));
    } catch (e) {
      mostrarErro(e);
    }
  }

  async function alterarSituacao(matricula: string, status: StatusAtendente, retornoEm?: string) {
    try {
      const atualizado = await api.alterarSituacao(matricula, status, retornoEm);
      setAtendentes((atual) => atual.map((a) => (a.matricula === matricula ? atualizado : a)));
      return true;
    } catch (e) {
      mostrarErro(e);
      return false;
    }
  }

  async function setLimiteMensal(limite: number) {
    const anterior = limiteMensal;
    setLimite(limite); // muda na tela na hora
    try {
      await api.salvarLimiteMensal(limite);
    } catch (e) {
      setLimite(anterior);
      mostrarErro(e);
    }
  }

  return (
    <GestorContext.Provider
      value={{
        trocas,
        atendentes,
        limiteMensal,
        carregando,
        recarregar,
        setLimiteMensal,
        aprovar,
        recusar,
        desfazer,
        alterarSituacao,
      }}>
      {children}
    </GestorContext.Provider>
  );
}

export function useGestor() {
  const ctx = useContext(GestorContext);
  if (!ctx) throw new Error('useGestor precisa estar dentro de GestorProvider');
  return ctx;
}

export function trocasDoMes(matricula: string, trocas: TrocaAprovacao[], atendentes: Atendente[]) {
  const base = atendentes.find((a) => a.matricula === matricula)?.trocasAnteriores ?? 0;
  const aprovadas = trocas.filter(
    (t) =>
      t.status === 'aprovada' &&
      (t.matriculaSolicitante === matricula || t.matriculaSubstituto === matricula)
  ).length;
  return base + aprovadas;
}

export function isUrgente(troca: TrocaAprovacao) {
  const dias = diasAte(troca.dataTurno);
  return troca.status === 'pendente' && dias >= 0 && dias <= 3;
}

// verifica problemas antes do gestor aprovar
export function conflitosDaTroca(
  troca: TrocaAprovacao,
  trocas: TrocaAprovacao[],
  atendentes: Atendente[],
  limiteMensal: number
) {
  const conflitos: string[] = [];
  const substituto = atendentes.find((a) => a.matricula === troca.matriculaSubstituto);

  if (substituto && substituto.status !== 'ativo') {
    conflitos.push(
      `${troca.substituto} está ${substituto.status === 'ferias' ? 'de férias' : 'afastado(a)'}` +
        (substituto.retornoEm ? ` até ${substituto.retornoEm}` : '')
    );
  }
  if (substituto && substituto.nivel !== troca.nivel) {
    conflitos.push(`${troca.substituto} é ${substituto.nivel}, turno exige ${troca.nivel}`);
  }
  if (trocasDoMes(troca.matriculaSolicitante, trocas, atendentes) >= limiteMensal) {
    conflitos.push(`${troca.solicitante} já atingiu o limite de ${limiteMensal} trocas no mês`);
  }
  if (trocasDoMes(troca.matriculaSubstituto, trocas, atendentes) >= limiteMensal) {
    conflitos.push(`${troca.substituto} já atingiu o limite de ${limiteMensal} trocas no mês`);
  }
  const mesmaData = trocas.some(
    (t) =>
      t.id !== troca.id &&
      t.status === 'aprovada' &&
      t.dataTurno === troca.dataTurno &&
      t.matriculaSubstituto === troca.matriculaSubstituto
  );
  if (mesmaData) {
    conflitos.push(`${troca.substituto} já cobre outro turno em ${troca.dataTurno}`);
  }
  return conflitos;
}
