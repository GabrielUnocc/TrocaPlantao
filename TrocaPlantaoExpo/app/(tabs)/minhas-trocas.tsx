import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip } from '@/components/atoms/Chip';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { AcaoItem } from '@/components/molecules/TrocaListItem';
import { TrocaList } from '@/components/organisms/TrocaList';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { useAuth } from '@/hooks/use-auth';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { cancelarTroca, listarMinhasTrocas } from '@/services/trocasApi';
import { Troca } from '@/types/troca';
import { avisar, confirmar } from '@/utils/dialogos';

type Filtro = 'ativas' | 'historico';

const ATIVAS = ['aberta', 'aguardando_gestor'];

// RN05, RN06, RN07: trocas que eu solicitei ou aceitei, com cancelar/desistir
export default function MinhasTrocasScreen() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { estado, dados, erro, atualizando, recarregar, atualizar } = useRequisicao(listarMinhasTrocas);
  const [filtro, setFiltro] = useState<Filtro>('ativas');
  const [cancelandoId, setCancelandoId] = useState<string | null>(null);

  const trocas = (dados ?? []).filter((t) =>
    filtro === 'ativas' ? ATIVAS.includes(t.status) : !ATIVAS.includes(t.status)
  );

  const souSolicitante = (t: Troca) => t.solicitante.id === usuario?.id;

  async function handleCancelar(troca: Troca) {
    const solicitante = souSolicitante(troca);
    const ok = await confirmar(
      solicitante ? 'Cancelar troca' : 'Desistir da troca',
      solicitante
        ? 'A troca será cancelada e o plantão continua sendo seu.'
        : 'Você deixa de cobrir este plantão e a troca volta a ficar disponível para outros colegas.',
      solicitante ? 'Cancelar troca' : 'Desistir'
    );
    if (!ok) return;
    setCancelandoId(troca.id);
    try {
      await cancelarTroca(troca.id);
      recarregar();
    } catch (e) {
      avisar('Não foi possível cancelar', mensagemDeErro(e));
    } finally {
      setCancelandoId(null);
    }
  }

  function acaoDoItem(t: Troca): AcaoItem | undefined {
    if (!ATIVAS.includes(t.status)) return undefined;
    if (souSolicitante(t)) {
      return { title: 'Cancelar troca', variant: 'danger', onPress: () => handleCancelar(t), loading: cancelandoId === t.id };
    }
    if (t.status === 'aguardando_gestor') {
      return { title: 'Desistir de cobrir', variant: 'danger', onPress: () => handleCancelar(t), loading: cancelandoId === t.id };
    }
    return undefined;
  }

  return (
    <TelaTemplate titulo="Minhas trocas" subtitulo={`${usuario?.nome ?? ''} · ${usuario?.matricula ?? ''}`}>
      <View style={styles.filtros}>
        <Chip label="Em andamento" selected={filtro === 'ativas'} onPress={() => setFiltro('ativas')} />
        <Chip label="Histórico" selected={filtro === 'historico'} onPress={() => setFiltro('historico')} />
      </View>

      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <TrocaList
          trocas={trocas}
          onPressItem={(t) => router.push({ pathname: '/troca/[id]', params: { id: t.id } })}
          acaoDoItem={acaoDoItem}
          papelDoItem={(t) => (souSolicitante(t) ? 'Você solicitou esta troca' : 'Você vai cobrir este plantão')}
          vazioTitulo={filtro === 'ativas' ? 'Nenhuma troca em andamento' : 'Nenhuma troca finalizada'}
          vazioSubtitulo={filtro === 'ativas' ? 'Publique um plantão na aba "Nova troca".' : undefined}
          atualizando={atualizando}
          onAtualizar={atualizar}
        />
      )}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  filtros: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 12 },
});
