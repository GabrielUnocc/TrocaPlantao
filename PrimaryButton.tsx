import { ActivityIndicator, Pressable, Text } from 'react-native';

type Props = {
  title: string;
  onPress: () => void;
  carregando?: boolean;
};

export function PrimaryButton({ title, onPress, carregando = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={carregando}
      style={{
        backgroundColor: '#2775F6',
        padding: 14,
        borderRadius: 8,
        opacity: carregando ? 0.7 : 1,
      }}>
      {carregando ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>{title}</Text>
      )}
    </Pressable>
  );
}
