import { StyleSheet, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Cores } from '@/constants/cores';

export function StatCard({ label, valor, cor }: { label: string; valor: string | number; cor: string }) {
  return (
    <View style={styles.card}>
      <AppText style={[styles.valor, { color: cor }]}>{valor}</AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: Cores.superficie,
    borderRadius: 14,
    padding: 14,
  },
  valor: { fontSize: 26, fontWeight: 'bold', marginBottom: 2 },
});
