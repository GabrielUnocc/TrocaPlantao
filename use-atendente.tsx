import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Troca } from '@/constants/gestor-data';
import { useSessao } from '@/hooks/use-sessao';
import * as api from '@/services/api';

// estado das abas do atendente (Trocas, Criar e Minhas Trocas), buscando tudo da API

export type NovaTroca = {
  equipe: string;
  nivel: string;
  dataTurno: string;
  turno: string;
  dataDesejada: string;
  observacao?: string;
};

type AtendenteContextValue = {
  trocasDisponiveis: Troca[];
  minhasTrocas: Troca[];
  carregando: boolean;
  recarregar: () => Promise<void>;
  solicitarTroca: (id: string) => Promise<boolean>;
  publicarTroca: (nova: NovaTroca) => Promise<boolean>;
  cancelarTroca: (id: string) => Promise<boolean>;
  confirmarProposta: (id: string) => Promise<boolean>;
  recusarProposta: (id: string) => Promise<boolean>;
};

const AtendenteContext = createContext<AtendenteContextValue | null>(null);

export function AtendenteProvider({ children }: { children: ReactNode }) {
  const { usuario } = useSessao();
  const [trocas, setTrocas] = useState<Troca[]>([]);
  const [carregando, setCarregando] = useState(true);
  const meuId = usuario?.id;

  async function recarregar() {
    try {
      const lista = await api.listarTrocas();
      setTrocas(lista);
    } catch (e) {
      Alert.alert('Erro', (e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    recarregar();
  }, []);

  // executa a chamada na API e atualiza a lista; devolve true se deu certo
  async function executar(acao: () => Promise<unknown>) {
    try {
      await acao();
      await recarregar();
      return true;
    } catch (e) {
      Alert.alert('Erro', (e as Error).message);
      return false;
    }
  }

  // feed: trocas abertas dos colegas + as que eu ja pedi
  const trocasDisponiveis = trocas.filter(
    (t) =>
      (t.status === 'aberta' && t.solicitanteId !== meuId) ||
      (t.status === 'negociacao' && t.substitutoId === meuId)
  );

  const minhasTrocas = trocas.filter((t) => t.solicitanteId === meuId);

  return (
    <AtendenteContext.Provider
      value={{
        trocasDisponiveis,
        minhasTrocas,
        carregando,
        recarregar,
        solicitarTroca: (id) => executar(() => api.solicitarTroca(id, meuId!)),
        publicarTroca: (nova) => executar(() => api.criarTroca({ ...nova, solicitanteId: meuId! })),
        cancelarTroca: (id) => executar(() => api.cancelarTroca(id)),
        confirmarProposta: (id) => executar(() => api.confirmarProposta(id)),
        recusarProposta: (id) => executar(() => api.recusarProposta(id)),
      }}>
      {children}
    </AtendenteContext.Provider>
  );
}

export function useAtendente() {
  const ctx = useContext(AtendenteContext);
  if (!ctx) throw new Error('useAtendente precisa estar dentro de AtendenteProvider');
  return ctx;
}
