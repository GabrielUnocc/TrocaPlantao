import { createContext, ReactNode, useContext, useState } from 'react';
import { Usuario } from '@/constants/gestor-data';

// guarda quem fez login para as outras telas usarem

type SessaoContextValue = {
  usuario: Usuario | null;
  entrar: (usuario: Usuario) => void;
  sair: () => void;
};

const SessaoContext = createContext<SessaoContextValue | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  return (
    <SessaoContext.Provider
      value={{
        usuario,
        entrar: setUsuario,
        sair: () => setUsuario(null),
      }}>
      {children}
    </SessaoContext.Provider>
  );
}

export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) throw new Error('useSessao precisa estar dentro de SessaoProvider');
  return ctx;
}
