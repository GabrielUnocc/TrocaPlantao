import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { Carregando } from '@/components/molecules/EstadoTela';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';

// Ponto de entrada: decide a rota conforme a sessão salva e o perfil
export default function Index() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={{ flex: 1, backgroundColor: Cores.fundo }}>
        <Carregando texto="Abrindo o TrocaPlantão..." />
      </View>
    );
  }
  if (!usuario) return <Redirect href="/login" />;
  return <Redirect href={usuario.perfil === 'gestor' ? '/gestor' : '/(tabs)'} />;
}
