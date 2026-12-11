import { StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Cores } from '@/constants/cores';
import { ACAO_HISTORICO } from '@/constants/status';
import { EventoHistorico } from '@/types/troca';
import { formatarDataHora } from '@/utils/datas';

// RN12: tudo o que aconteceu com a troca fica registrado
export function HistoricoTimeline({ eventos }: { eventos: EventoHistorico[] }) {
  return (
    <View>
      {eventos.map((ev, i) => (
        <View key={`${ev.em}-${i}`} style={styles.item}>
          <View style={styles.trilho}>
            <View style={styles.ponto} />
            {i < eventos.length - 1 ? <View style={styles.linha} /> : null}
          </View>
          <View style={styles.conteudo}>
            <AppText style={styles.acao}>{ACAO_HISTORICO[ev.acao]}</AppText>
            <AppText variant="caption">
              {ev.por} · {formatarDataHora(ev.em)}
            </AppText>
            {ev.detalhe ? <AppText style={styles.detalhe}>“{ev.detalhe}”</AppText> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row' },
  trilho: { width: 20, alignItems: 'center' },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: Cores.primaria, marginTop: 4 },
  linha: { width: 2, flex: 1, backgroundColor: Cores.borda, marginVertical: 2 },
  conteudo: { flex: 1, paddingBottom: 16, paddingLeft: 6 },
  acao: { color: Cores.texto, fontWeight: '600' },
  detalhe: { marginTop: 4, fontStyle: 'italic' },
});
