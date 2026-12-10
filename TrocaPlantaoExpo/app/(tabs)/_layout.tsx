import { Redirect, Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';

// Bottom Bar do colaborador (Tabs do Expo Router)
export default function TabLayout() {
  const { usuario, carregando } = useAuth();
  if (!carregando && !usuario) return <Redirect href="/login" />;
  if (usuario?.perfil === 'gestor') return <Redirect href="/gestor" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Cores.primaria,
        tabBarInactiveTintColor: Cores.textoFraco,
        tabBarStyle: { backgroundColor: Cores.superficie, borderTopColor: Cores.superficieAlta },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Disponíveis',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="arrow.2.squarepath" color={color} />,
        }}
      />
      <Tabs.Screen
        name="criar"
        options={{
          title: 'Nova troca',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="plus.circle.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="minhas-trocas"
        options={{
          title: 'Minhas trocas',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
