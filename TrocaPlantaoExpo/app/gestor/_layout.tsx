import { Redirect, Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Cores } from '@/constants/cores';
import { useAuth } from '@/hooks/use-auth';

// Bottom Bar do gestor: Dashboard, Aprovações e Escala do dia
export default function GestorLayout() {
  const { usuario, carregando } = useAuth();
  if (!carregando && !usuario) return <Redirect href="/login" />;
  if (usuario && usuario.perfil !== 'gestor') return <Redirect href="/(tabs)" />;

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
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="chart.bar.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="aprovacoes"
        options={{
          title: 'Aprovações',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="checkmark.circle.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="escala"
        options={{
          title: 'Escala do dia',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="calendar" color={color} />,
        }}
      />
    </Tabs>
  );
}
