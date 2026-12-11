const express = require('express');
const db = require('../db');
const { dataValida, hoje } = require('../datas');

const router = express.Router();

// status de uma troca:
// aberta -> negociacao (alguem pediu) -> pendente (com o gestor) -> aprovada / recusada
// aberta -> cancelada

const SELECT_TROCAS = `
  SELECT t.*,
    s.nome AS solicitante_nome, s.matricula AS solicitante_matricula,
    sub.nome AS substituto_nome, sub.matricula AS substituto_matricula
  FROM trocas t
  JOIN usuarios s ON s.id = t.solicitante_id
  LEFT JOIN usuarios sub ON sub.id = t.substituto_id
`;

function formatarTroca(t) {
  return {
    id: String(t.id),
    solicitanteId: t.solicitante_id,
    solicitante: t.solicitante_nome,
    matriculaSolicitante: t.solicitante_matricula,
    substitutoId: t.substituto_id,
    substituto: t.substituto_nome || '',
    matriculaSubstituto: t.substituto_matricula || '',
    nivel: t.nivel,
    equipe: t.equipe,
    dataTurno: t.data_turno,
    turno: t.turno,
    dataDesejada: t.data_desejada,
    turnoDesejado: t.turno_desejado,
    observacao: t.observacao || undefined,
    status: t.status,
    motivoRecusa: t.motivo_recusa || undefined,
    solicitadaEm: t.solicitada_em,
    decididaEm: t.decidida_em || undefined,
  };
}

function buscarTroca(id) {
  const troca = db.prepare(SELECT_TROCAS + ' WHERE t.id = ?').get(id);
  return troca ? formatarTroca(troca) : null;
}

// troca a status se ela estiver em um dos status permitidos
function mudarStatus(req, res, permitidos, campos) {
  const troca = db.prepare('SELECT * FROM trocas WHERE id = ?').get(req.params.id);

  if (!troca) {
    return res.status(404).json({ erro: 'Troca não encontrada' });
  }
  if (!permitidos.includes(troca.status)) {
    return res.status(400).json({ erro: `Não é possível fazer isso com uma troca "${troca.status}"` });
  }

  const colunas = Object.keys(campos).map((c) => `${c} = ?`).join(', ');
  db.prepare(`UPDATE trocas SET ${colunas} WHERE id = ?`).run(...Object.values(campos), troca.id);

  res.json(buscarTroca(troca.id));
}

// GET /trocas
router.get('/', (req, res) => {
  const lista = db.prepare(SELECT_TROCAS + ' ORDER BY t.id DESC').all();
  res.json(lista.map(formatarTroca));
});

// POST /trocas -> atendente publica um turno para trocar
router.post('/', (req, res) => {
  const { solicitanteId, equipe, nivel, dataTurno, turno, dataDesejada, observacao } = req.body;

  if (!solicitanteId || !equipe || !nivel || !dataTurno || !turno || !dataDesejada) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios' });
  }
  if (!dataValida(dataTurno) || !dataValida(dataDesejada)) {
    return res.status(400).json({ erro: 'Data inválida, use dd/mm/aaaa' });
  }

  const usuario = db.prepare('SELECT id FROM usuarios WHERE id = ?').get(solicitanteId);
  if (!usuario) {
    return res.status(400).json({ erro: 'Usuário não encontrado' });
  }

  const resultado = db
    .prepare(
      `INSERT INTO trocas (solicitante_id, equipe, nivel, data_turno, turno, data_desejada, observacao, solicitada_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(solicitanteId, equipe.trim(), nivel, dataTurno, turno, dataDesejada, observacao || null, hoje());

  res.status(201).json(buscarTroca(resultado.lastInsertRowid));
});

// PATCH /trocas/:id/solicitar -> outro atendente quer ficar com o turno
router.patch('/:id/solicitar', (req, res) => {
  const { substitutoId } = req.body;
  const troca = db.prepare('SELECT solicitante_id FROM trocas WHERE id = ?').get(req.params.id);

  if (troca && troca.solicitante_id === substitutoId) {
    return res.status(400).json({ erro: 'Você não pode pedir a sua própria troca' });
  }
  mudarStatus(req, res, ['aberta'], { substituto_id: substitutoId, status: 'negociacao' });
});

// PATCH /trocas/:id/confirmar -> dono aceita a proposta e manda para o gestor
router.patch('/:id/confirmar', (req, res) => {
  mudarStatus(req, res, ['negociacao'], { status: 'pendente', solicitada_em: hoje() });
});

// PATCH /trocas/:id/recusar-proposta -> dono nao aceita, volta a ficar aberta
router.patch('/:id/recusar-proposta', (req, res) => {
  mudarStatus(req, res, ['negociacao'], { status: 'aberta', substituto_id: null });
});

// PATCH /trocas/:id/cancelar
router.patch('/:id/cancelar', (req, res) => {
  mudarStatus(req, res, ['aberta'], { status: 'cancelada' });
});

// PATCH /trocas/:id/aprovar (gestor)
router.patch('/:id/aprovar', (req, res) => {
  mudarStatus(req, res, ['pendente'], { status: 'aprovada', decidida_em: hoje(), motivo_recusa: null });
});

// PATCH /trocas/:id/recusar (gestor)
router.patch('/:id/recusar', (req, res) => {
  const motivo = (req.body.motivo || '').trim();
  if (!motivo) {
    return res.status(400).json({ erro: 'Informe o motivo da recusa' });
  }
  mudarStatus(req, res, ['pendente'], { status: 'recusada', decidida_em: hoje(), motivo_recusa: motivo });
});

// PATCH /trocas/:id/desfazer -> volta a decisao do gestor para pendente
router.patch('/:id/desfazer', (req, res) => {
  mudarStatus(req, res, ['aprovada', 'recusada'], { status: 'pendente', decidida_em: null, motivo_recusa: null });
});

module.exports = router;
