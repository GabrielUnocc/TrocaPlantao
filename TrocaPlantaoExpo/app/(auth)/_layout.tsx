import { Stack } from 'expo-router';

// Grupo (auth): não aparece na URL, só organiza as telas de autenticação
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
