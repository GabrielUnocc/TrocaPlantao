import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Avatar } from '../atoms/Avatar';
import { StatusBadge } from '../atoms/Badge';
import { PrimaryButton } from '../atoms/PrimaryButton';
import { Cores } from '@/constants/cores';
import { Troca } from '@/types/troca';
import { diaDaSemana, formatarData, textoPrazo } from '@/utils/datas';

// Equivalente ao UserListItem da aula: recebe os dados por props e
// avisa o "pai" pelas funções onPress / acao.onPress
export type AcaoItem = {
  title: string;
  variant?: 'primary' | 'danger' | 'success' | 'secondary';
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  aviso?: string; // motivo exibido acima do botão (ex.: regra de jornada)
};

type TrocaListItemProps = {
  troca: Troca;
  onPress: () => void;
  acao?: AcaoItem;
  papel?: string; // ex.: "Você solicitou" / "Você vai cobrir"
};

export function TrocaListItem({ troca, onPress, acao, papel }: TrocaListItemProps) {
  const { plantao, solicitante, aceitante } = troca;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={styles.topo}>
        <Avatar nome={solicitante.nome} />
        <View style={styles.pessoa}>
          <AppText variant="subtitle" style={styles.nome}>
            {solicitante.nome}
          </AppText>
          <AppText variant="caption">
            {solicitante.matricula} · {solicitante.nivel} · {solicitante.equipe}
          </AppText>
        </View>
        <StatusBadge status={troca.status} />
      </View>

      <View style={styles.plantao}>
        <View style={styles.bloco}>
          <AppText variant="label">Plantão</AppText>
          <AppText style={styles.valor}>
            {formatarData(plantao.data)} ({diaDaSemana(plantao.data)})
          </AppText>
          <AppText variant="caption">{plantao.turno}</AppText>
        </View>
        <View style={styles.blocoDireita}>
          <AppText variant="label">Quando</AppText>
          <AppText style={styles.valor}>{textoPrazo(plantao.data)}</AppText>
        </View>
      </View>

      {aceitante ? (
        <AppText style={styles.linha}>⇄ Cobertura: {aceitante.nome}</AppText>
      ) : null}
      {troca.observacao ? <AppText style={styles.linha}>“{troca.observacao}”</AppText> : null}
      {troca.parecerGestor ? (
        <AppText style={[styles.linha, styles.parecer]}>Gestor: {troca.parecerGestor}</AppText>
      ) : null}
      {papel ? <AppText variant="caption" style={styles.papel}>{papel}</AppText> : null}

      {acao ? (
        <View style={styles.acao}>
          {acao.aviso ? <AppText style={styles.aviso}>{acao.aviso}</AppText> : null}
          <PrimaryButton {...acao} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Cores.superficie, borderRadius: 16, padding: 16, marginBottom: 12 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  pessoa: { flex: 1 },
  nome: { fontSize: 15 },
  plantao: {
    flexDirection: 'row',
    backgroundColor: Cores.superficieAlta,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  bloco: { flex: 1 },
  blocoDireita: { alignItems: 'flex-end' },
  valor: { color: Cores.texto, fontWeight: 'bold', fontSize: 15, marginVertical: 2 },
  linha: { marginBottom: 6 },
  parecer: { color: Cores.alerta },
  papel: { marginTop: 2 },
  acao: { marginTop: 8 },
  aviso: { color: Cores.alerta, fontSize: 13, marginBottom: 8 },
});
