import { StyleSheet, Text, View } from 'react-native';
import { STATUS_TROCA } from '@/constants/status';
import { StatusTroca } from '@/types/troca';

type BadgeProps = {
  label: string;
  color: string;
  background: string;
};

export function Badge({ label, color, background }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.texto, { color }]}>{label}</Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: StatusTroca }) {
  const config = STATUS_TROCA[status];
  return <Badge label={config.label} color={config.cor} background={config.fundo} />;
}

const styles = StyleSheet.create({
  badge: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' },
  texto: { fontSize: 11, fontWeight: '700' },
});
