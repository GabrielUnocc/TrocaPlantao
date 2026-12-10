import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { EscalaList } from '@/components/organisms/EscalaList';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Cores } from '@/constants/cores';
import { useRequisicao } from '@/hooks/useRequisicao';
import { buscarEscala } from '@/services/trocasApi';
import { diaDaSemana, formatarData, hojeIso, somarDias, textoPrazo } from '@/utils/datas';

// RN14: lista de funcionários que trabalham em um dia escolhido
export default function EscalaScreen() {
  const [data, setData] = useState(hojeIso());
  const buscar = useCallback(() => buscarEscala(data), [data]);
  const { estado, dados, erro, recarregar } = useRequisicao(buscar);
  const ehHoje = data === hojeIso();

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

      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <EscalaList
          itens={dados ?? []}
          cabecalho={<AppText variant="caption">{dados?.length ?? 0} colaborador(es) escalado(s)</AppText>}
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
});
