import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText } from '@/components/atoms/AppText';
import { Avatar } from '@/components/atoms/Avatar';
import { StatusBadge } from '@/components/atoms/Badge';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { DecisaoForm } from '@/components/molecules/DecisaoForm';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { OfflineBanner } from '@/components/molecules/OfflineBanner';
import { HistoricoTimeline } from '@/components/organisms/HistoricoTimeline';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { aceitarTroca, buscarTroca, cancelarTroca, decidirTroca } from '@/services/trocasApi';
import { DecisaoGestor } from '@/types/troca';
import { UsuarioResumo } from '@/types/usuario';
import { diaDaSemana, formatarData, textoPrazo } from '@/utils/datas';
import { avisar, confirmar } from '@/utils/dialogos';

function Pessoa({ rotulo, pessoa }: { rotulo: string; pessoa: UsuarioResumo | null }) {
  return (
    <View style={styles.pessoa}>
      <AppText variant="label">{rotulo}</AppText>
      {pessoa ? (
        <View style={styles.pessoaLinha}>
          <Avatar nome={pessoa.nome} size={34} />
          <View>
            <AppText style={styles.forte}>{pessoa.nome}</AppText>
            <AppText variant="caption">
              {pessoa.matricula} · {pessoa.nivel}
            </AppText>
          </View>
        </View>
      ) : (
        <AppText style={styles.aguardando}>Ninguém aceitou ainda</AppText>
      )}
    </View>
  );
}

// Rota dinâmica do Expo Router: /troca/<id>
export default function DetalheTrocaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { usuario } = useAuth();
  const buscar = useCallback(() => buscarTroca(id), [id]);
  const { estado, dados: troca, erro, recarregar } = useRequisicao(buscar);
  const [processando, setProcessando] = useState(false);

  if (estado === 'loading' || estado === 'idle') return <Carregando />;
  if (estado === 'error' || !troca) return <ErroComRetry mensagem={erro} onRetry={recarregar} />;

  const ehGestor = usuario?.perfil === 'gestor';
  const souSolicitante = troca.solicitante.id === usuario?.id;
  const souAceitante = troca.aceitante?.id === usuario?.id;
  const ativa = troca.status === 'aberta' || troca.status === 'aguardando_gestor';

  async function executar(acao: () => Promise<unknown>, sucesso: string) {
    setProcessando(true);
    try {
      await acao();
      avisar('Pronto', sucesso);
      recarregar();
    } catch (e) {
      avisar('Não foi possível concluir', mensagemDeErro(e));
    } finally {
      setProcessando(false);
    }
  }

  async function handleAceitar() {
    if (await confirmar('Aceitar troca', 'Você vai cobrir este plantão. O gestor ainda precisa aprovar.', 'Aceitar')) {
      executar(() => aceitarTroca(troca!.id), 'Troca aceita. Agora ela aguarda o gestor.');
    }
  }

  async function handleCancelar() {
    const texto = souSolicitante ? 'A troca será cancelada.' : 'A troca volta a ficar disponível para outros colegas.';
    if (await confirmar(souSolicitante ? 'Cancelar troca' : 'Desistir', texto, 'Confirmar')) {
      executar(() => cancelarTroca(troca!.id), souSolicitante ? 'Troca cancelada.' : 'Você desistiu da troca.');
    }
  }

  async function handleDecisao(decisao: DecisaoGestor, comentario: string) {
    try {
      await decidirTroca(troca!.id, decisao, comentario);
      avisar('Decisão registrada', 'Os colaboradores já podem ver o resultado.');
      router.back();
    } catch (e) {
      avisar('Não foi possível registrar', mensagemDeErro(e));
    }
  }

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.topo}>
            <View>
              <AppText variant="label">Plantão</AppText>
              <AppText variant="title">
                {formatarData(troca.plantao.data)} ({diaDaSemana(troca.plantao.data)})
              </AppText>
              <AppText>
                {troca.plantao.turno} · {textoPrazo(troca.plantao.data)}
              </AppText>
            </View>
            <StatusBadge status={troca.status} />
          </View>

          <View style={styles.pessoas}>
            <Pessoa rotulo="Titular (solicitou)" pessoa={troca.solicitante} />
            <Pessoa rotulo="Vai cobrir" pessoa={troca.aceitante} />
          </View>

          <AppText variant="caption">Equipe {troca.solicitante.equipe}</AppText>

          {troca.observacao ? (
            <View style={styles.caixa}>
              <AppText variant="label">Observação do solicitante</AppText>
              <AppText style={styles.textoCaixa}>{troca.observacao}</AppText>
            </View>
          ) : null}

          {troca.parecerGestor ? (
            <View style={[styles.caixa, styles.caixaGestor]}>
              <AppText variant="label">
                {troca.status === 'reprovada' ? 'Motivo da reprovação' : 'Parecer do gestor'}
              </AppText>
              <AppText style={styles.textoCaixa}>{troca.parecerGestor}</AppText>
            </View>
          ) : null}
        </View>

        {/* Ações do colaborador */}
        {!ehGestor && troca.status === 'aberta' && !souSolicitante ? (
          troca.bloqueio ? (
            <View style={[styles.caixa, styles.caixaAlerta]}>
              <AppText variant="label">Você não pode cobrir este plantão</AppText>
              <AppText style={styles.textoCaixa}>{troca.bloqueio}</AppText>
            </View>
          ) : (
            <PrimaryButton title="Aceitar e cobrir plantão" onPress={handleAceitar} loading={processando} />
          )
        ) : null}
        {!ehGestor && ativa && (souSolicitante || (souAceitante && troca.status === 'aguardando_gestor')) ? (
          <PrimaryButton
            title={souSolicitante ? 'Cancelar troca' : 'Desistir de cobrir'}
            variant="danger"
            onPress={handleCancelar}
            loading={processando}
          />
        ) : null}

        {/* Decisão do gestor */}
        {ehGestor && troca.status === 'aguardando_gestor' ? (
          <View style={styles.card}>
            {troca.bloqueioAprovacao ? (
              <View style={[styles.caixa, styles.caixaAlerta, styles.avisoDecisao]}>
                <AppText variant="label">Aprovar violaria a escala de {troca.aceitante?.nome}</AppText>
                <AppText style={styles.textoCaixa}>{troca.bloqueioAprovacao}</AppText>
              </View>
            ) : null}
            <DecisaoForm onSubmit={handleDecisao} />
          </View>
        ) : null}

        <View style={[styles.card, styles.historico]}>
          <AppText variant="subtitle" style={styles.historicoTitulo}>
            Histórico
          </AppText>
          <HistoricoTimeline eventos={troca.historico} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.fundo },
  scroll: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { backgroundColor: Cores.superficie, borderRadius: 16, padding: 16 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  pessoas: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  pessoa: { flex: 1, backgroundColor: Cores.superficieAlta, borderRadius: 12, padding: 12, gap: 8 },
  pessoaLinha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  forte: { color: Cores.texto, fontWeight: '600' },
  aguardando: { fontStyle: 'italic' },
  caixa: { backgroundColor: Cores.superficieAlta, borderRadius: 12, padding: 12, marginTop: 12 },
  caixaGestor: { borderLeftWidth: 3, borderLeftColor: Cores.alerta },
  caixaAlerta: { borderLeftWidth: 3, borderLeftColor: Cores.perigo, marginTop: 0 },
  avisoDecisao: { marginBottom: 12 },
  textoCaixa: { color: Cores.texto, marginTop: 4 },
  historico: { marginTop: 4 },
  historicoTitulo: { marginBottom: 14 },
});
