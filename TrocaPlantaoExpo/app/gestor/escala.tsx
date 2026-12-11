import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { EscalaList } from '@/components/organisms/EscalaList';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Cores } from '@/constants/cores';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { buscarEscala, removerPlantao } from '@/services/trocasApi';
import { ItemEscala } from '@/types/troca';
import { avisar, confirmar } from '@/utils/dialogos';
import { diaDaSemana, formatarData, hojeIso, somarDias, textoPrazo } from '@/utils/datas';

// RN14: lista de funcionários que trabalham em um dia escolhido
// RN19/RN20: o gestor escala ou tira pessoas, sempre validado pelas regras de jornada no servidor
export default function EscalaScreen() {
  const router = useRouter();
  const [data, setData] = useState(hojeIso());
  const [removendoId, setRemovendoId] = useState<string | null>(null);
  const buscar = useCallback(() => buscarEscala(data), [data]);
  const { estado, dados, erro, recarregar } = useRequisicao(buscar);
  const ehHoje = data === hojeIso();
  const passado = data < hojeIso();

  async function handleRemover(item: ItemEscala) {
    const ok = await confirmar(
      'Remover da escala',
      `${item.colaborador.nome} deixa de trabalhar em ${formatarData(item.data)} (${item.turno}). A alteração fica registrada.`,
      'Remover'
    );
    if (!ok) return;
    setRemovendoId(item.plantaoId);
    try {
      await removerPlantao(item.plantaoId);
      recarregar();
    } catch (e) {
      avisar('Não foi possível remover', mensagemDeErro(e));
    } finally {
      setRemovendoId(null);
    }
  }

  return (
    <TelaTemplate titulo="Escala do dia" subtitulo="Quem trabalha em cada turno">
      <View style={styles.seletor}>
        <Pressable style={styles.seta} onPress={() => setData(somarDias(data, -1))} accessibilityLabel="Dia anterior">
          <IconSymbol name="chevron.left" size={26} color={Cores.texto} />
        </Pressable>
        <View style={styles.dataBox}>
          <AppText variant="subtitle">
            {formatarData(data)} ({diaDaSemana(data)})
          </AppText>
          <AppText variant="caption">{ehHoje ? 'hoje' : textoPrazo(data)}</AppText>
        </View>
        <Pressable style={styles.seta} onPress={() => setData(somarDias(data, 1))} accessibilityLabel="Próximo dia">
          <IconSymbol name="chevron.right" size={26} color={Cores.texto} />
        </Pressable>
      </View>
      {!ehHoje ? (
        <Pressable onPress={() => setData(hojeIso())} style={styles.hoje}>
          <AppText style={styles.hojeTexto}>Voltar para hoje</AppText>
        </Pressable>
      ) : null}

      {!passado ? (
        <View style={styles.escalar}>
          <PrimaryButton
            title="Escalar colaborador"
            onPress={() => router.push({ pathname: '/escala/nova', params: { data } })}
          />
        </View>
      ) : null}

      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <EscalaList
          itens={dados ?? []}
          onRemover={handleRemover}
          removendoId={removendoId}
          cabecalho={<AppText variant="caption" style={styles.contador}>{dados?.length ?? 0} colaborador(es) escalado(s)</AppText>}
        />
      )}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  seletor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    backgroundColor: Cores.superficie,
    borderRadius: 14,
    padding: 8,
  },
  seta: { padding: 8 },
  dataBox: { flex: 1, alignItems: 'center' },
  hoje: { alignSelf: 'center', marginTop: 8 },
  hojeTexto: { color: Cores.primaria, fontWeight: '600' },
  escalar: { marginHorizontal: 16, marginTop: 12 },
  contador: { marginTop: 12 },
});
