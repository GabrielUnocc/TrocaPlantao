import { Pressable, SectionList, StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Avatar } from '../atoms/Avatar';
import { Badge } from '../atoms/Badge';
import { ListaVazia } from '../molecules/EstadoTela';
import { Cores } from '@/constants/cores';
import { ItemEscala } from '@/types/troca';

type EscalaListProps = {
  itens: ItemEscala[];
  cabecalho?: React.ReactElement;
  onRemover?: (item: ItemEscala) => void; // RN20: gestor tira o plantão da escala
  removendoId?: string | null;
};

// RN14: quem trabalha no dia, agrupado por turno
export function EscalaList({ itens, cabecalho, onRemover, removendoId }: EscalaListProps) {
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
            {item.origem === 'gestor' ? (
              <AppText variant="caption" style={styles.extra}>
                Escalado pelo gestor
              </AppText>
            ) : null}
            {item.emTroca ? (
              <AppText variant="caption" style={styles.cobrindo}>
                Troca em andamento
              </AppText>
            ) : null}
          </View>
          <View style={styles.direita}>
            {item.cobrindo ? <Badge label="Troca" color={Cores.alerta} background="#2A2010" /> : null}
            {onRemover && item.podeRemover ? (
              <Pressable
                onPress={() => onRemover(item)}
                disabled={removendoId === item.plantaoId}
                accessibilityLabel={`Remover ${item.colaborador.nome} da escala`}
                style={styles.remover}>
                <AppText style={styles.removerTexto}>{removendoId === item.plantaoId ? '...' : 'Remover'}</AppText>
              </Pressable>
            ) : null}
          </View>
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
  extra: { color: Cores.roxo, marginTop: 2 },
  direita: { alignItems: 'flex-end', gap: 6 },
  remover: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: '#4A2020' },
  removerTexto: { color: Cores.perigo, fontSize: 12, fontWeight: '600' },
});
