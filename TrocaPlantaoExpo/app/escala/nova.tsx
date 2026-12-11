import { useCallback, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Avatar } from '@/components/atoms/Avatar';
import { Chip } from '@/components/atoms/Chip';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { Carregando, ErroComRetry, ListaVazia } from '@/components/molecules/EstadoTela';
import { OfflineBanner } from '@/components/molecules/OfflineBanner';
import { Cores } from '@/constants/cores';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { buscarCandidatos, escalarColaborador } from '@/services/trocasApi';
import { Candidato, Turno, TURNOS } from '@/types/troca';
import { diaDaSemana, formatarData, textoPrazo } from '@/utils/datas';
import { avisar } from '@/utils/dialogos';

const NOMES_TURNO: Record<Turno, string> = {
  '07:00 – 19:00': 'Diurno (07h–19h)',
  '19:00 – 07:00': 'Noturno (19h–07h)',
};

// RN19: o gestor escolhe turno e colaborador. O servidor devolve quem pode
// trabalhar e, para quem não pode, o motivo (um plantão por dia, 11h de descanso, 60h em 7 dias).
export default function EscalarScreen() {
  const { data } = useLocalSearchParams<{ data: string }>();
  const router = useRouter();
  const [turno, setTurno] = useState<Turno>(TURNOS[0]);
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const buscar = useCallback(() => buscarCandidatos(data, turno), [data, turno]);
  const { estado, dados, erro, recarregar } = useRequisicao(buscar);

  // Só vale a seleção de quem está livre no turno escolhido
  const selecionado = dados?.find((c) => c.id === selecionadoId && !c.bloqueio) ?? null;
  const livres = dados?.filter((c) => !c.bloqueio).length ?? 0;

  function trocarTurno(novo: Turno) {
    setTurno(novo);
    setSelecionadoId(null);
  }

  async function handleEscalar() {
    if (!selecionado) return;
    setSalvando(true);
    try {
      await escalarColaborador(selecionado.id, data, turno);
      avisar('Escala atualizada', `${selecionado.nome} foi escalado(a) em ${formatarData(data)}, ${NOMES_TURNO[turno]}.`);
      router.back();
    } catch (e) {
      avisar('Não foi possível escalar', mensagemDeErro(e));
      recarregar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <View style={styles.topo}>
        <AppText variant="label">Data</AppText>
        <AppText variant="title">
          {formatarData(data)} ({diaDaSemana(data)})
        </AppText>
        <AppText variant="caption">{textoPrazo(data)}</AppText>

        <AppText variant="label" style={styles.rotulo}>
          Turno
        </AppText>
        <View style={styles.chips}>
          {TURNOS.map((t) => (
            <Chip key={t} label={NOMES_TURNO[t]} selected={turno === t} onPress={() => trocarTurno(t)} />
          ))}
        </View>
      </View>

      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <FlatList
          data={dados ?? []}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.lista}
          ListHeaderComponent={
            <AppText variant="caption" style={styles.resumo}>
              {livres} de {dados?.length ?? 0} colaborador(es) podem trabalhar neste turno
            </AppText>
          }
          ListEmptyComponent={<ListaVazia titulo="Nenhum colaborador cadastrado" />}
          renderItem={({ item }) => (
            <CandidatoItem
              candidato={item}
              selecionado={item.id === selecionado?.id}
              onPress={() => setSelecionadoId(item.id)}
            />
          )}
        />
      )}

      <View style={styles.rodape}>
        <PrimaryButton
          title={selecionado ? `Escalar ${selecionado.nome.split(' ')[0]}` : 'Escolha um colaborador'}
          onPress={handleEscalar}
          disabled={!selecionado}
          loading={salvando}
        />
      </View>
    </View>
  );
}

function CandidatoItem({
  candidato,
  selecionado,
  onPress,
}: {
  candidato: Candidato;
  selecionado: boolean;
  onPress: () => void;
}) {
  const bloqueado = Boolean(candidato.bloqueio);
  return (
    <Pressable
      onPress={onPress}
      disabled={bloqueado}
      accessibilityState={{ disabled: bloqueado, selected: selecionado }}
      style={[styles.item, selecionado && styles.itemSelecionado, bloqueado && styles.itemBloqueado]}>
      <Avatar nome={candidato.nome} size={36} color={bloqueado ? Cores.textoFraco : Cores.primaria} />
      <View style={styles.info}>
        <AppText style={styles.nome}>{candidato.nome}</AppText>
        <AppText variant="caption">
          {candidato.matricula} · {candidato.nivel} · {candidato.equipe}
        </AppText>
        {candidato.bloqueio ? (
          <AppText variant="caption" style={styles.motivo}>
            {candidato.bloqueio}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.fundo },
  topo: { backgroundColor: Cores.superficie, padding: 16, gap: 2 },
  rotulo: { marginTop: 14, marginBottom: 8 },
  chips: { flexDirection: 'row', gap: 8 },
  lista: { padding: 16, paddingBottom: 24 },
  resumo: { marginBottom: 10 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Cores.superficie,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  itemSelecionado: { borderColor: Cores.primaria, backgroundColor: '#13284A' },
  itemBloqueado: { opacity: 0.55 },
  info: { flex: 1 },
  nome: { color: Cores.texto, fontWeight: '600' },
  motivo: { color: Cores.alerta, marginTop: 2 },
  rodape: { padding: 16, borderTopWidth: 1, borderTopColor: Cores.superficieAlta, backgroundColor: Cores.superficie },
});
