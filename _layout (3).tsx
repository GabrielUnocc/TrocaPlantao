import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { GestorProvider, useGestor } from '@/hooks/use-gestor';
import { useSessao } from '@/hooks/use-sessao';

function GestorTabs() {
  const { trocas, carregando } = useGestor();
  const pendentes = trocas.filter((t) => t.status === 'pendente').length;

  if (carregando) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F1923', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2775F6" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2775F6',
        tabBarInactiveTintColor: '#596579',
        tabBarStyle: {
          backgroundColor: '#162030',
          borderTopColor: '#1E2A38',
        },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Painel',
          tabBarIcon: ({ color }) => <MaterialIcons size={26} name="bar-chart" color={color} />,
        }}
      />
      <Tabs.Screen
        name="aprovacoes"
        options={{
          title: 'Aprovações',
          tabBarBadge: pendentes > 0 ? pendentes : undefined,
          tabBarBadgeStyle: { backgroundColor: '#F5A623', color: '#0F1923' },
          tabBarIcon: ({ color }) => (
            <MaterialIcons size={26} name="check-circle" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="equipe"
        options={{
          title: 'Equipe',
          tabBarIcon: ({ color }) => <MaterialIcons size={26} name="groups" color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function GestorLayout() {
  const { usuario } = useSessao();

  if (!usuario || usuario.perfil !== 'gestor') {
    return <Redirect href="/login" />;
  }

  return (
    <GestorProvider>
      <GestorTabs />
    </GestorProvider>
  );
}
