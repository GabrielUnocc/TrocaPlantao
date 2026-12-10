import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { AcaoItem, TrocaListItem } from '../molecules/TrocaListItem';
import { ListaVazia } from '../molecules/EstadoTela';
import { Cores } from '@/constants/cores';
import { Troca } from '@/types/troca';

// Equivalente ao UserList da aula: FlatList + item + ListEmptyComponent
type TrocaListProps = {
  trocas: Troca[];
  onPressItem: (troca: Troca) => void;
  acaoDoItem?: (troca: Troca) => AcaoItem | undefined;
  papelDoItem?: (troca: Troca) => string | undefined;
  vazioTitulo: string;
  vazioSubtitulo?: string;
  atualizando?: boolean;
  onAtualizar?: () => void;
  cabecalho?: React.ReactElement;
};

export function TrocaList({
  trocas,
  onPressItem,
  acaoDoItem,
  papelDoItem,
  vazioTitulo,
  vazioSubtitulo,
  atualizando = false,
  onAtualizar,
  cabecalho,
}: TrocaListProps) {
  return (
    <FlatList
      data={trocas}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TrocaListItem
          troca={item}
          onPress={() => onPressItem(item)}
          acao={acaoDoItem?.(item)}
          papel={papelDoItem?.(item)}
        />
      )}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={<ListaVazia titulo={vazioTitulo} subtitulo={vazioSubtitulo} />}
      contentContainerStyle={styles.lista}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onAtualizar ? (
          <RefreshControl refreshing={atualizando} onRefresh={onAtualizar} tintColor={Cores.primaria} />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
});
