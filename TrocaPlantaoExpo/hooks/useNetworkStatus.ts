import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

// Igual ao exemplo da aula de API: null = ainda desconhecido, false = sem conexão.
export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      // isInternetReachable vem null enquanto o teste de internet não termina;
      // só consideramos offline quando ele é explicitamente false.
      setIsConnected(Boolean(state.isConnected && state.isInternetReachable !== false));
    });
    return unsubscribe;
  }, []);

  return { isConnected };
}
