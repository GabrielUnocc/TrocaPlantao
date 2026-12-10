import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '@/components/atoms/AppText';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { StatCard } from '@/components/molecules/StatCard';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { Cores } from '@/constants/cores';
import { STATUS_TROCA } from '@/constants/status';
import { useRequisicao } from '@/hooks/useRequisicao';
import { buscarDashboard } from '@/services/trocasApi';
import { StatusTroca } from '@/types/troca';
import { formatarData, textoPrazo } from '@/utils/datas';

const LEGENDA: StatusTroca[] = ['aprovada', 'aguardando_gestor', 'reprovada'];

// RN13: dashboard do gestor
export default function DashboardScreen() {
  const router = useRouter();
  const { estado, dados, erro, atualizando, recarregar, atualizar } = useRequisicao(buscarDashboard);

  let conteudo;
  if (estado === 'loading' || estado === 'idle') {
    conteudo = <Carregando />;
  } else if (estado === 'error' || !dados) {
    conteudo = <ErroComRetry mensagem={erro} onRetry={recarregar} />;
  } else {
    const { porStatus } = dados;
    const maiorTotal = Math.max(1, ...dados.porEquipe.map((e) => e.total));
    conteudo = (
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={Cores.primaria} />}>
        <View style={styles.grade}>
          <StatCard label="Aguardando você" valor={porStatus.aguardando_gestor} cor={Cores.alerta} />
          <StatCard label="Taxa de aprovação" valor={`${dados.taxaAprovacao}%`} cor={Cores.primaria} />
          <StatCard
            label="Aprovadas (c/ ressalvas)"
            valor={`${porStatus.aprovada + porStatus.aprovada_com_ressalvas} (${porStatus.aprovada_com_ressalvas})`}
            cor={Cores.sucesso}
          />
          <StatCard label="Reprovadas" valor={porStatus.reprovada} cor={Cores.perigo} />
          <StatCard label="Abertas (sem cobertura)" valor={porStatus.aberta} cor={Cores.roxo} />
          <StatCard label="Escalados hoje" valor={dados.escaladosHoje} cor={Cores.textoSecundario} />
        </View>

        <View style={styles.cabecalhoSecao}>
          <AppText variant="subtitle">Próximas pendentes</AppText>
          <Pressable onPress={() => router.navigate('/gestor/aprovacoes')}>
            <AppText style={styles.link}>Ver todas</AppText>
          </Pressable>
        </View>
        {dados.proximasPendentes.length === 0 ? (
          <View style={styles.caixa}>
            <AppText>✓ Nenhuma troca aguardando aprovação.</AppText>
          </View>
        ) : (
          dados.proximasPendentes.map((t) => (
            <Pressable
              key={t.id}
              style={styles.pendente}
              onPress={() => router.push({ pathname: '/troca/[id]', params: { id: t.id } })}>
              <View style={styles.prazo}>
                <AppText style={styles.prazoTexto}>{textoPrazo(t.plantao.data)}</AppText>
              </View>
              <View style={{ flex: 1 }}>
                <AppText style={styles.forte} numberOfLines={1}>
                  {t.solicitante.nome} ⇄ {t.aceitante?.nome}
                </AppText>
                <AppText variant="caption">
                  {formatarData(t.plantao.data)} · {t.plantao.turno} · {t.solicitante.equipe}
                </AppText>
              </View>
              <AppText style={styles.chevron}>›</AppText>
            </Pressable>
          ))
        )}

        <AppText variant="subtitle" style={styles.tituloSecao}>
          Trocas por equipe
        </AppText>
        <View style={styles.caixa}>
          {dados.porEquipe.map((e) => (
            <View key={e.equipe} style={styles.equipe}>
              <View style={styles.equipeLinha}>
                <AppText style={styles.forte}>{e.equipe}</AppText>
                <AppText variant="caption">{e.total} troca(s)</AppText>
              </View>
              <View style={styles.trilho}>
                <View style={[styles.barra, { width: `${(e.total / maiorTotal) * 100}%` }]}>
                  {e.aprovadas > 0 ? <View style={{ flex: e.aprovadas, backgroundColor: STATUS_TROCA.aprovada.cor }} /> : null}
                  {e.pendentes > 0 ? (
                    <View style={{ flex: e.pendentes, backgroundColor: STATUS_TROCA.aguardando_gestor.cor }} />
                  ) : null}
                  {e.reprovadas > 0 ? (
                    <View style={{ flex: e.reprovadas, backgroundColor: STATUS_TROCA.reprovada.cor }} />
                  ) : null}
                  {e.total - e.aprovadas - e.pendentes - e.reprovadas > 0 ? (
                    <View
                      style={{ flex: e.total - e.aprovadas - e.pendentes - e.reprovadas, backgroundColor: Cores.borda }}
                    />
                  ) : null}
                </View>
              </View>
            </View>
          ))}
          <View style={styles.legenda}>
            {LEGENDA.map((s) => (
              <View key={s} style={styles.legendaItem}>
                <View style={[styles.legendaCor, { backgroundColor: STATUS_TROCA[s].cor }]} />
                <AppText variant="caption">{STATUS_TROCA[s].label}</AppText>
              </View>
            ))}
            <View style={styles.legendaItem}>
              <View style={[styles.legendaCor, { backgroundColor: Cores.borda }]} />
              <AppText variant="caption">Abertas/canceladas</AppText>
            </View>
          </View>
        </View>

        <Pressable style={[styles.caixa, styles.atalho]} onPress={() => router.navigate('/gestor/escala')}>
          <AppText style={styles.forte}>📅 Ver quem trabalha hoje</AppText>
          <AppText style={styles.chevron}>›</AppText>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <TelaTemplate titulo="Visão geral" subtitulo="Olá, gestor 👋">
      {conteudo}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cabecalhoSecao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },
  tituloSecao: { marginTop: 24, marginBottom: 10 },
  link: { color: Cores.primaria, fontWeight: '600' },
  caixa: { backgroundColor: Cores.superficie, borderRadius: 14, padding: 14 },
  pendente: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Cores.superficie,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  prazo: { backgroundColor: '#2A2010', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 10, minWidth: 74 },
  prazoTexto: { color: Cores.alerta, fontWeight: 'bold', fontSize: 12, textAlign: 'center' },
  forte: { color: Cores.texto, fontWeight: '600' },
  chevron: { fontSize: 22, color: Cores.textoFraco },
  equipe: { marginBottom: 14 },
  equipeLinha: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  trilho: { height: 10, backgroundColor: Cores.superficieAlta, borderRadius: 5, overflow: 'hidden' },
  barra: { flexDirection: 'row', height: 10 },
  legenda: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendaCor: { width: 10, height: 10, borderRadius: 2 },
  atalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
});
