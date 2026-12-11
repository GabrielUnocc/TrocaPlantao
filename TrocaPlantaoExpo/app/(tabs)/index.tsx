import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '@/components/atoms/AppText';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { TrocaList } from '@/components/organisms/TrocaList';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { useAuth } from '@/hooks/use-auth';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { aceitarTroca, listarTrocasDisponiveis } from '@/services/trocasApi';
import { Troca } from '@/types/troca';
import { formatarData } from '@/utils/datas';
import { avisar, confirmar } from '@/utils/dialogos';

// RN03 + RN04: trocas abertas de colegas, com o botão "Aceitar"
export default function DisponiveisScreen() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { estado, dados, erro, atualizando, recarregar, atualizar } = useRequisicao(listarTrocasDisponiveis);
  const [aceitandoId, setAceitandoId] = useState<string | null>(null);
  const trocas = dados ?? [];

  // Mensagem do exemplo de useEffect da aula. Como ela só depende da lista,
  // o React recomenda calculá-la direto na renderização (o lint do React Compiler
  // não permite setState síncrono dentro de useEffect).
  let message: string;
  if (trocas.length === 0) {
    message = 'Nenhuma troca disponível no momento';
  } else if (trocas.length === 1) {
    message = 'Existe 1 plantão esperando cobertura';
  } else {
    message = `Existem ${trocas.length} plantões esperando cobertura`;
  }

  async function handleAceitar(troca: Troca) {
    const ok = await confirmar(
      'Aceitar troca',
      `Você vai cobrir o plantão de ${troca.solicitante.nome} em ${formatarData(troca.plantao.data)} (${troca.plantao.turno}). ` +
        'A troca ainda precisa ser aprovada pelo gestor.',
      'Aceitar'
    );
    if (!ok) return;
    setAceitandoId(troca.id);
    try {
      await aceitarTroca(troca.id);
      avisar('Troca aceita', 'Agora ela aguarda a aprovação do gestor. Acompanhe em "Minhas trocas".');
      recarregar();
    } catch (e) {
      avisar('Não foi possível aceitar', mensagemDeErro(e));
    } finally {
      setAceitandoId(null);
    }
  }

  return (
    <TelaTemplate titulo="Trocas disponíveis" subtitulo={`Olá, ${usuario?.nome.split(' ')[0] ?? ''} 👋`}>
      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <TrocaList
          trocas={trocas}
          cabecalho={<AppText style={styles.mensagem}>{message} · equipe {usuario?.equipe}</AppText>}
          onPressItem={(t) => router.push({ pathname: '/troca/[id]', params: { id: t.id } })}
          acaoDoItem={(t) =>
            t.bloqueio
              ? { title: 'Você não pode cobrir', variant: 'secondary', onPress: () => {}, disabled: true, aviso: t.bloqueio }
              : { title: 'Aceitar e cobrir plantão', onPress: () => handleAceitar(t), loading: aceitandoId === t.id }
          }
          vazioTitulo="Nenhuma troca aberta"
          vazioSubtitulo="Quando um colega da sua equipe publicar um plantão, ele aparece aqui."
          atualizando={atualizando}
          onAtualizar={atualizar}
        />
      )}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  mensagem: { marginBottom: 12 },
});
