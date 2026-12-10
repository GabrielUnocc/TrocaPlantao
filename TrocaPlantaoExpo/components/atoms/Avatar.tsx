import { StyleSheet, Text, View } from 'react-native';
import { Cores } from '@/constants/cores';

export function Avatar({ nome, size = 40, color = Cores.primaria }: { nome: string; size?: number; color?: string }) {
  return (
    <View style={[styles.circulo, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.letra, { fontSize: size * 0.42 }]}>{nome.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circulo: { justifyContent: 'center', alignItems: 'center' },
  letra: { color: Cores.texto, fontWeight: 'bold' },
});
