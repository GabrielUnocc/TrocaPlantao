import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { Cores } from '@/constants/cores';
import { AuthProvider } from '@/hooks/use-auth';

const tema = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: Cores.fundo, card: Cores.superficie, primary: Cores.primaria },
};

// Layout raiz: Stack com o grupo (auth), as abas do colaborador (tabs),
// as abas do gestor e o detalhe da troca.
export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider value={tema}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="gestor" />
          <Stack.Screen
            name="troca/[id]"
            options={{
              headerShown: true,
              title: 'Detalhes da troca',
              headerStyle: { backgroundColor: Cores.superficie },
              headerTintColor: Cores.texto,
            }}
          />
          <Stack.Screen
            name="escala/nova"
            options={{
              headerShown: true,
              title: 'Escalar colaborador',
              headerStyle: { backgroundColor: Cores.superficie },
              headerTintColor: Cores.texto,
            }}
          />
        </Stack>
        <StatusBar style="light" />
      </ThemeProvider>
    </AuthProvider>
  );
}
