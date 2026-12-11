import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Troca } from '@/constants/gestor-data';
import { useAtendente } from '@/hooks/use-atendente';

function TrocaCard({
  troca,
  onSolicitar,
}: {
  troca: Troca;
  onSolicitar: (id: string) => void;
}) {
  // em negociacao = eu ja pedi essa troca
  const solicitada = troca.status === 'negociacao';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{troca.solicitante.charAt(0)}</Text>
        </View>
        <View style={styles.cardHeaderInfo}>
          <Text style={styles.nomeText}>{troca.solicitante}</Text>
          <Text style={styles.matriculaText}>{troca.matriculaSolicitante}</Text>
        </View>
        <View style={styles.nivelBadge}>
          <Text style={styles.nivelText}>{troca.nivel}</Text>
        </View>
      </View>

      <View style={styles.equipeRow}>
        <Text style={styles.equipeIcon}>💼</Text>
        <Text style={styles.equipeText}>{troca.equipe}</Text>
      </View>

      <View style={styles.datesRow}>
        <View style={styles.dateBlock}>
          <Text style={styles.dateLabel}>Oferece</Text>
          <Text style={styles.dateValue}>{troca.dataTurno}</Text>
          <Text style={styles.turnoText}>{troca.turno}</Text>
        </View>
        <View style={styles.arrowBlock}>
          <Text style={styles.arrow}>⇄</Text>
        </View>
        <View style={styles.dateBlock}>
          <Text style={styles.dateLabel}>Deseja</Text>
          <Text style={styles.dateValue}>{troca.dataDesejada}</Text>
          <Text style={styles.turnoText}>{troca.turnoDesejado}</Text>
        </View>
      </View>

      {troca.observacao && <Text style={styles.observacao}>📝 {troca.observacao}</Text>}

      <TouchableOpacity
        style={[styles.solicitarButton, solicitada && styles.solicitadoButton]}
        disabled={solicitada}
        onPress={() => onSolicitar(troca.id)}>
        <Text style={styles.solicitarText}>
          {solicitada ? '✓ Solicitação enviada' : 'Solicitar Troca'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function TrocasScreen() {
  const { trocasDisponiveis: trocas, solicitarTroca, carregando, recarregar } = useAtendente();
  const [atualizando, setAtualizando] = useState(false);
  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  function handleSolicitar(id: string) {
    const troca = trocas.find((t) => t.id === id);
    if (!troca) return;
    Alert.alert(
      'Solicitar troca',
      `Você assume o turno de ${troca.solicitante} em ${troca.dataTurno} (${troca.turno}) e ele(a) assume o seu em ${troca.dataDesejada}. Confirmar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Solicitar',
          onPress: async () => {
            const ok = await solicitarTroca(id);
            if (ok) {
              Alert.alert('Solicitação enviada', `Aguarde a resposta de ${troca.solicitante}.`);
            }
          },
        },
      ]
    );
  }

  async function atualizar() {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>{saudacao} 👋</Text>
          <Text style={styles.headerTitle}>Trocas Disponíveis</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{trocas.filter((t) => t.status === 'aberta').length}</Text>
        </View>
      </View>

      <FlatList
        data={trocas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TrocaCard troca={item} onSolicitar={handleSolicitar} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={atualizando}
        onRefresh={atualizar}
        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator size="large" color="#2775F6" style={{ marginTop: 40 }} />
          ) : (
            <Text style={styles.vazio}>Nenhuma troca disponível no momento.</Text>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1923',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerGreeting: {
    fontSize: 14,
    color: '#596579',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  countBadge: {
    backgroundColor: '#2775F6',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#162030',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2775F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  nomeText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  matriculaText: {
    color: '#596579',
    fontSize: 12,
    marginTop: 2,
  },
  nivelBadge: {
    backgroundColor: '#1E2A38',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  nivelText: {
    color: '#2775F6',
    fontSize: 11,
    fontWeight: '600',
  },
  equipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2A38',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 12,
  },
  equipeIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  equipeText: {
    color: '#AABBC9',
    fontSize: 13,
  },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  dateBlock: {
    flex: 1,
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 11,
    color: '#596579',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  turnoText: {
    fontSize: 11,
    color: '#596579',
    marginTop: 2,
  },
  arrowBlock: {
    paddingHorizontal: 12,
  },
  arrow: {
    fontSize: 20,
    color: '#2775F6',
  },
  solicitarButton: {
    backgroundColor: '#2775F6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  observacao: {
    color: '#AABBC9',
    fontSize: 13,
    marginBottom: 12,
  },
  vazio: {
    color: '#596579',
    textAlign: 'center',
    marginTop: 40,
  },
  solicitadoButton: {
    backgroundColor: '#162A18',
  },
  solicitarText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
