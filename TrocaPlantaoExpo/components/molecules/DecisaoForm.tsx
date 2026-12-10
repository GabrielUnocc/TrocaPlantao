import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppText } from '../atoms/AppText';
import { Chip } from '../atoms/Chip';
import { InputField } from '../atoms/InputField';
import { PrimaryButton } from '../atoms/PrimaryButton';
import { Cores } from '@/constants/cores';
import { DecisaoGestor } from '@/types/troca';

// Formulário do gestor: aprovar, aprovar com ressalvas (texto obrigatório)
// ou reprovar (motivo opcional) — RN09, RN10, RN11
const OPCOES: { valor: DecisaoGestor; label: string }[] = [
  { valor: 'aprovada', label: 'Aprovar' },
  { valor: 'aprovada_com_ressalvas', label: 'Aprovar c/ ressalvas' },
  { valor: 'reprovada', label: 'Reprovar' },
];

const MOTIVOS_SUGERIDOS = ['Cobertura insuficiente no turno', 'Nível diferente do exigido', 'Período de alta demanda'];

type DecisaoFormProps = {
  onSubmit: (decisao: DecisaoGestor, comentario: string) => Promise<void>;
};

export function DecisaoForm({ onSubmit }: DecisaoFormProps) {
  const [decisao, setDecisao] = useState<DecisaoGestor | null>(null);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit() {
    if (!decisao) return setError('Escolha uma decisão');
    if (decisao === 'aprovada_com_ressalvas' && !comentario.trim()) {
      return setError('Descreva a ressalva');
    }
    setError('');
    setEnviando(true);
    try {
      await onSubmit(decisao, comentario.trim());
    } finally {
      setEnviando(false);
    }
  }

  const rotulo =
    decisao === 'aprovada_com_ressalvas'
      ? 'Ressalva* (os colaboradores verão)'
      : decisao === 'reprovada'
        ? 'Motivo da reprovação (opcional)'
        : 'Comentário (opcional)';

  return (
    <View>
      <AppText variant="label" style={styles.titulo}>
        Decisão do gestor
      </AppText>
      <View style={styles.chips}>
        {OPCOES.map((o) => (
          <Chip key={o.valor} label={o.label} selected={decisao === o.valor} onPress={() => setDecisao(o.valor)} />
        ))}
      </View>

      {decisao === 'reprovada' ? (
        <View style={styles.chips}>
          {MOTIVOS_SUGERIDOS.map((m) => (
            <Chip key={m} label={m} selected={comentario === m} onPress={() => setComentario(m)} />
          ))}
        </View>
      ) : null}

      {decisao ? (
        <InputField
          label={rotulo}
          value={comentario}
          onChangeText={setComentario}
          placeholder="Escreva aqui..."
          attributes={{ multiline: true, style: { minHeight: 70, textAlignVertical: 'top' } }}
        />
      ) : null}

      {error ? <Text style={styles.erro}>{error}</Text> : null}
      <PrimaryButton
        title="Registrar decisão"
        variant={decisao === 'reprovada' ? 'danger' : 'success'}
        onPress={handleSubmit}
        loading={enviando}
        disabled={!decisao}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  erro: { color: Cores.perigo, marginBottom: 12, fontSize: 13 },
});
