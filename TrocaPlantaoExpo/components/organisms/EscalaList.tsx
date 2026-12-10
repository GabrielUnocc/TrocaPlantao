import { SectionList, StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Avatar } from '../atoms/Avatar';
import { Badge } from '../atoms/Badge';
import { ListaVazia } from '../molecules/EstadoTela';
import { Cores } from '@/constants/cores';
import { ItemEscala } from '@/types/troca';

// RN14: quem trabalha no dia, agrupado por turno
export function EscalaList({ itens, cabecalho }: { itens: ItemEscala[]; cabecalho?: React.ReactElement }) {
  const turnos = [...new Set(itens.map((i) => i.turno))];
  const secoes = turnos.map((turno) => ({ turno, data: itens.filter((i) => i.turno === turno) }));

  return (
    <SectionList
      sections={secoes}
      keyExtractor={(item) => item.plantaoId}
      ListHeaderComponent={cabecalho}
      renderSectionHeader={({ section }) => (
        <AppText variant="label" style={styles.secao}>
          {section.turno} · {section.data.length} pessoa(s)
        </AppText>
      )}
      renderItem={({ item }) => (
        <View style={styles.linha}>
          <Avatar nome={item.colaborador.nome} size={36} color={item.cobrindo ? Cores.alerta : Cores.primaria} />
          <View style={styles.info}>
            <AppText style={styles.nome}>{item.colaborador.nome}</AppText>
            <AppText variant="caption">
              {item.colaborador.matricula} · {item.colaborador.nivel} · {item.colaborador.equipe}
            </AppText>
            {item.cobrindo ? (
              <AppText variant="caption" style={styles.cobrindo}>
                Cobrindo {item.cobrindo.nome} (troca aprovada)
              </AppText>
            ) : null}
          </View>
          {item.cobrindo ? <Badge label="Troca" color={Cores.alerta} background="#2A2010" /> : null}
        </View>
      )}
      ListEmptyComponent={<ListaVazia titulo="Ninguém escalado neste dia" />}
      contentContainerStyle={styles.lista}
      stickySectionHeadersEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  lista: { paddingHorizontal: 16, paddingBottom: 24 },
  secao: { marginTop: 16, marginBottom: 8 },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Cores.superficie,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  info: { flex: 1 },
  nome: { color: Cores.texto, fontWeight: '600' },
  cobrindo: { color: Cores.alerta, marginTop: 2 },
});
