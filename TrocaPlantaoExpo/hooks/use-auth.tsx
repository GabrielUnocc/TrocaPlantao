import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import * as authApi from '@/services/authApi';
import { definirToken, ehErroDeSessao } from '@/services/api';
import { limparCache } from '@/services/cache';
import { apagarToken, lerToken, salvarToken } from '@/services/tokenStorage';
import { Usuario } from '@/types/usuario';

type AuthContextValue = {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<Usuario>;
  sair: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Ao abrir o app, recupera a sessão salva no SecureStore
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const token = await lerToken();
        if (!token) return;
        definirToken(token);
        setUsuario(await authApi.buscarUsuarioLogado());
      } catch (erro) {
        if (ehErroDeSessao(erro)) {
          await apagarToken();
          definirToken(null);
        }
      } finally {
        setCarregando(false);
      }
    }
    restaurarSessao();
  }, []);

  async function entrar(email: string, senha: string) {
    const { token, usuario: logado } = await authApi.login(email, senha);
    await salvarToken(token);
    definirToken(token);
    await limparCache();
    setUsuario(logado);
    return logado;
  }

  async function sair() {
    try {
      await authApi.logout();
    } catch {
      // Mesmo sem rede, encerramos a sessão no aparelho
    }
    await apagarToken();
    await limparCache();
    definirToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return ctx;
}
