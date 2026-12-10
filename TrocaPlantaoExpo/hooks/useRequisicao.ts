import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { mensagemDeErro } from '@/services/api';

// Os "quatro estados da interface" da aula de API
export type EstadoRequisicao = 'idle' | 'loading' | 'success' | 'error';

// Busca dados sempre que a tela ganha foco (useFocusEffect é o useEffect da navegação).
// `buscar` precisa ser estável: uma função do service ou um useCallback.
export function useRequisicao<T>(buscar: () => Promise<T>) {
  const [estado, setEstado] = useState<EstadoRequisicao>('idle');
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState('');
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(
    async (modo: 'inicial' | 'atualizar') => {
      if (modo === 'atualizar') setAtualizando(true);
      // Se já há dados na tela, recarrega em segundo plano sem piscar o loading
      else setEstado((atual) => (atual === 'success' ? atual : 'loading'));
      try {
        setDados(await buscar());
        setErro('');
        setEstado('success');
      } catch (e) {
        setErro(mensagemDeErro(e));
        setEstado('error');
      } finally {
        setAtualizando(false);
      }
    },
    [buscar]
  );

  useFocusEffect(
    useCallback(() => {
      carregar('inicial');
    }, [carregar])
  );

  return {
    estado,
    dados,
    erro,
    atualizando,
    recarregar: () => carregar('inicial'),
    atualizar: () => carregar('atualizar'),
  };
}
