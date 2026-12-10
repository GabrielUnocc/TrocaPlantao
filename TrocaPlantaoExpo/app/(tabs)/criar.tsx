import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '@/components/atoms/AppText';
import { InputField } from '@/components/atoms/InputField';
import { PrimaryButton } from '@/components/atoms/PrimaryButton';
import { Carregando, ErroComRetry, ListaVazia } from '@/components/molecules/EstadoTela';
import { TelaTemplate } from '@/components/templates/TelaTemplate';
import { Cores } from '@/constants/cores';
import { useRequisicao } from '@/hooks/useRequisicao';
import { mensagemDeErro } from '@/services/api';
import { criarTroca, listarMeusPlantoes } from '@/services/trocasApi';
import { diaDaSemana, formatarData, textoPrazo } from '@/utils/datas';
import { avisar } from '@/utils/dialogos';

// RN01 + RN02: o colaborador escolhe um dos SEUS plantões e publica a troca
export default function CriarTrocaScreen() {
  const router = useRouter();
  const { estado, dados, erro, recarregar } = useRequisicao(listarMeusPlantoes);
  const [plantaoId, setPlantaoId] = useState<string | null>(null);
  const [observacao, setObservacao] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handlePublicar() {
    if (!plantaoId) {
      setError('Escolha o plantão que você não pode cumprir');
      return;
    }
    setError('');
    setEnviando(true);
    try {
      await criarTroca(plantaoId, observacao);
      setPlantaoId(null);
      setObservacao('');
      avisar('Troca publicada', 'Seus colegas de equipe já podem aceitar o plantão.');
      router.navigate('/minhas-trocas');
    } catch (e) {
      setError(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  let conteudo;
  if (estado === 'loading' || estado === 'idle') {
    conteudo = <Carregando texto="Buscando seus plantões..." />;
  } else if (estado === 'error') {
    conteudo = <ErroComRetry mensagem={erro} onRetry={recarregar} />;
  } else if (!dados?.length) {
    conteudo = <ListaVazia titulo="Você não tem plantões futuros" />;
  } else {
    conteudo = (
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.secao}>
          <AppText variant="subtitle" style={styles.secaoTitulo}>
            1. Qual plantão você não pode cumprir?
          </AppText>
          {dados.map((p) => {
            const selecionado = plantaoId === p.id;
            return (
              <Pressable
                key={p.id}
                disabled={p.emTroca}
                onPress={() => setPlantaoId(p.id)}
                style={[styles.plantao, selecionado && styles.plantaoSelecionado, p.emTroca && styles.plantaoInativo]}>
                <View style={[styles.radio, selecionado && styles.radioMarcado]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.plantaoData}>
                    {formatarData(p.data)} ({diaDaSemana(p.data)}) · {textoPrazo(p.data)}
                  </Text>
                  <Text style={styles.plantaoTurno}>{p.turno}</Text>
                </View>
                {p.emTroca ? <Text style={styles.emTroca}>já em troca</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.secao}>
          <AppText variant="subtitle" style={styles.secaoTitulo}>
            2. Quer explicar o motivo?
          </AppText>
          <InputField
            label="Observação (opcional)"
            value={observacao}
            onChangeText={setObservacao}
            placeholder="Ex.: consulta médica, prova da faculdade..."
            attributes={{ multiline: true, maxLength: 200, style: { minHeight: 80, textAlignVertical: 'top' } }}
          />
        </View>

        {error ? <Text style={styles.erro}>{error}</Text> : null}
        <PrimaryButton title="Publicar troca" onPress={handlePublicar} loading={enviando} />
      </ScrollView>
    );
  }

  return (
    <TelaTemplate titulo="Nova troca" subtitulo="Publique um plantão para a sua equipe">
      {conteudo}
    </TelaTemplate>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  secao: { backgroundColor: Cores.superficie, borderRadius: 16, padding: 16, marginBottom: 16 },
  secaoTitulo: { marginBottom: 14 },
  plantao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  plantaoSelecionado: { borderColor: Cores.primaria, backgroundColor: '#16243A' },
  plantaoInativo: { opacity: 0.45 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: Cores.textoFraco },
  radioMarcado: { borderColor: Cores.primaria, backgroundColor: Cores.primaria },
  plantaoData: { color: Cores.texto, fontWeight: '600', fontSize: 14 },
  plantaoTurno: { color: Cores.textoFraco, fontSize: 12, marginTop: 2 },
  emTroca: { color: Cores.alerta, fontSize: 11 },
  erro: { color: Cores.perigo, marginBottom: 12, fontSize: 13 },
});
