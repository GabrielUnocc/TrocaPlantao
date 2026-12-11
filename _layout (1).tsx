import { Redirect, Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { AtendenteProvider } from '@/hooks/use-atendente';
import { useSessao } from '@/hooks/use-sessao';

export default function TabLayout() {
  const { usuario } = useSessao();

  // sem login volta para a tela inicial
  if (!usuario) {
    return <Redirect href="/login" />;
  }

  return (
    <AtendenteProvider>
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
            title: 'Trocas',
            tabBarIcon: ({ color }) => (
              <MaterialIcons size={26} name="swap-horiz" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="criar"
          options={{
            title: 'Criar',
            tabBarIcon: ({ color }) => (
              <MaterialIcons size={26} name="add-circle" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="minhas-trocas"
          options={{
            title: 'Minhas Trocas',
            tabBarIcon: ({ color }) => (
              <MaterialIcons size={26} name="person" color={color} />
            ),
          }}
        />
      </Tabs>
    </AtendenteProvider>
  );
}
