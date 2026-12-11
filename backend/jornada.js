// Regras trabalhistas da escala (RN15–RN18).
// São usadas em todo lugar que coloca alguém em um plantão:
// geração automática, gestor escalando, colaborador aceitando troca e gestor aprovando.

const TURNOS = ['07:00 – 19:00', '19:00 – 07:00'];

const HORAS_PLANTAO = 12;
const DESCANSO_MINIMO_HORAS = 11; // CLT, art. 66: 11h entre duas jornadas
const MAX_PLANTOES_7_DIAS = 5; // 5 x 12h = 60h em qualquer janela de 7 dias

const HORA = 60 * 60 * 1000;

function somarDiasIso(iso, dias) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function diferencaDias(deIso, ateIso) {
  return Math.round((new Date(`${ateIso}T12:00:00Z`) - new Date(`${deIso}T12:00:00Z`)) / (24 * HORA));
}

function formatarCurta(iso) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

// Início e fim do plantão em milissegundos (o noturno termina no dia seguinte)
function periodo({ data, turno }) {
  const horaInicio = turno === TURNOS[0] ? 7 : 19;
  const inicio = new Date(`${data}T${String(horaInicio).padStart(2, '0')}:00:00`).getTime();
  return { inicio, fim: inicio + HORAS_PLANTAO * HORA };
}

/**
 * Verifica se a pessoa pode assumir o plantão `novo` ({ data, turno }).
 * `plantoes` é a escala inteira; `ignorarId` exclui um plantão da conta
 * (por exemplo, o próprio plantão que está sendo trocado).
 * Retorna null se pode, ou o motivo do bloqueio.
 */
function motivoBloqueio(plantoes, usuarioId, novo, { ignorarId } = {}) {
  if (!TURNOS.includes(novo.turno)) return 'Turno inválido.';
  const daPessoa = plantoes.filter((p) => p.usuarioId === usuarioId && p.id !== ignorarId);

  // RN16 — um plantão por dia
  if (daPessoa.some((p) => p.data === novo.data)) {
    return 'Já tem plantão neste dia.';
  }

  // RN17 — descanso mínimo entre jornadas
  const n = periodo(novo);
  const folga = DESCANSO_MINIMO_HORAS * HORA;
  const colado = daPessoa.find((p) => {
    const o = periodo(p);
    return n.inicio < o.fim + folga && o.inicio < n.fim + folga;
  });
  if (colado) {
    return `Descanso menor que ${DESCANSO_MINIMO_HORAS}h em relação ao plantão de ${formatarCurta(colado.data)} (${colado.turno}).`;
  }

  // RN18 — limite de horas em qualquer janela de 7 dias
  for (let inicio = -6; inicio <= 0; inicio++) {
    const de = somarDiasIso(novo.data, inicio);
    const ate = somarDiasIso(de, 6);
    const naJanela = daPessoa.filter((p) => p.data >= de && p.data <= ate).length + 1;
    if (naJanela > MAX_PLANTOES_7_DIAS) {
      return `Passaria de ${MAX_PLANTOES_7_DIAS * HORAS_PLANTAO}h (${MAX_PLANTOES_7_DIAS} plantões) entre ${formatarCurta(de)} e ${formatarCurta(ate)}.`;
    }
  }
  return null;
}

// O plantão já começou? (não se mexe em plantão em andamento ou passado)
function jaComecou(plantao, agora = Date.now()) {
  return periodo(plantao).inicio <= agora;
}

module.exports = {
  TURNOS,
  DESCANSO_MINIMO_HORAS,
  MAX_PLANTOES_7_DIAS,
  somarDiasIso,
  diferencaDias,
  periodo,
  motivoBloqueio,
  jaComecou,
};
