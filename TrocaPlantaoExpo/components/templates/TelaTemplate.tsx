import { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OfflineBanner } from '../molecules/OfflineBanner';
import { TopBar } from '../organisms/TopBar';
import { Cores } from '@/constants/cores';

// Template (Atomic Design): layout com TopBar + aviso de rede + conteúdo.
// A barra inferior (BottomBar) é a das Tabs do Expo Router.
type TelaTemplateProps = {
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
};

export function TelaTemplate({ titulo, subtitulo, children }: TelaTemplateProps) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TopBar titulo={titulo} subtitulo={subtitulo} />
      <OfflineBanner />
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.fundo },
});
