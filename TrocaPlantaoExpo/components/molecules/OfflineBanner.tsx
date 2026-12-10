import { StyleSheet, Text, View } from 'react-native';
import { Cores } from '@/constants/cores';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

// Usa o hook do NetInfo (aula de API) para avisar quando o aparelho está sem conexão
export function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  if (isConnected !== false) return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.texto}>Sem conexão — mostrando os últimos dados salvos</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#4A2020', paddingVertical: 6, paddingHorizontal: 16 },
  texto: { color: Cores.texto, fontSize: 12, textAlign: 'center' },
});
