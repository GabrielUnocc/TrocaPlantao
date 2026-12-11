import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip } from '@/components/atoms/Chip';
import { Carregando, ErroComRetry } from '@/components/molecules/EstadoTela';
import { TrocaList } from '@/components/organisms/TrocaList';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { STATUS_TROCA } from '@/constants/status';
import { useRequisicao } from '@/hooks/useRequisicao';
import { listarTodasTrocas } from '@/services/trocasApi';
import { StatusTroca } from '@/types/troca';

const FILTROS: (StatusTroca | 'todas')[] = [
  'aguardando_gestor',
  'aprovada',
  'aprovada_com_ressalvas',
  'reprovada',
  'aberta',
  'cancelada',
  'todas',
];

// RN08: fila de aprovação (e histórico das demais trocas)
export default function AprovacoesScreen() {
  const router = useRouter();
  const [filtro, setFiltro] = useState<StatusTroca | 'todas'>('aguardando_gestor');
  const buscar = useCallback(() => listarTodasTrocas(filtro === 'todas' ? undefined : filtro), [filtro]);
  const { estado, dados, erro, atualizando, recarregar, atualizar } = useRequisicao(buscar);

  return (
    <TelaTemplate titulo="Aprovações" subtitulo="Trocas da sua área">
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {FILTROS.map((f) => (
            <Chip
              key={f}
              label={f === 'todas' ? 'Todas' : STATUS_TROCA[f].label}
              selected={filtro === f}
              onPress={() => setFiltro(f)}
            />
          ))}
        </ScrollView>
      </View>

      {estado === 'loading' || estado === 'idle' ? (
        <Carregando />
      ) : estado === 'error' ? (
        <ErroComRetry mensagem={erro} onRetry={recarregar} />
      ) : (
        <TrocaList
          trocas={dados ?? []}
          onPressItem={(t) => router.push({ pathname: '/troca/[id]', params: { id: t.id } })}
          acaoDoItem={(t) =>
            t.status === 'aguardando_gestor'
              ? {
                  title: 'Analisar e decidir',
                  onPress: () => router.push({ pathname: '/troca/[id]', params: { id: t.id } }),
                }
              : undefined
          }
          vazioTitulo={filtro === 'aguardando_gestor' ? 'Nada para aprovar 🎉' : 'Nenhuma troca com este status'}
          atualizando={atualizando}
          onAtualizar={atualizar}
        />
      )}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  filtros: { gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
});
