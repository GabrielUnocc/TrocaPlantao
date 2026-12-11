const express = require('express');
const db = require('../db');
const { dataValida } = require('../datas');

const router = express.Router();

const SITUACOES = ['ativo', 'ferias', 'afastado'];

// nunca devolve a senha
function formatarUsuario(u) {
  return {
    id: u.id,
    nome: u.nome,
    matricula: u.matricula,
    email: u.email,
    perfil: u.perfil,
    nivel: u.nivel,
    equipe: u.equipe,
    status: u.status,
    retornoEm: u.retorno_em || undefined,
    trocasAnteriores: u.trocas_anteriores,
  };
}

// GET /usuarios -> lista os atendentes (equipe do gestor)
router.get('/', (req, res) => {
  const lista = db
    .prepare("SELECT * FROM usuarios WHERE perfil = 'atendente' ORDER BY nome")
    .all();
  res.json(lista.map(formatarUsuario));
});

// PATCH /usuarios/:matricula/situacao -> ferias, afastado ou ativo
router.patch('/:matricula/situacao', (req, res) => {
  const { status, retornoEm } = req.body;

  if (!SITUACOES.includes(status)) {
    return res.status(400).json({ erro: 'Situação inválida' });
  }
  // data de retorno e opcional, mas se vier tem que ser valida
  if (retornoEm && !dataValida(retornoEm)) {
    return res.status(400).json({ erro: 'Data de retorno inválida (dd/mm/aaaa)' });
  }

  const resultado = db
    .prepare('UPDATE usuarios SET status = ?, retorno_em = ? WHERE matricula = ?')
    .run(status, status === 'ativo' ? null : retornoEm || null, req.params.matricula);

  if (resultado.changes === 0) {
    return res.status(404).json({ erro: 'Atendente não encontrado' });
  }

  const usuario = db.prepare('SELECT * FROM usuarios WHERE matricula = ?').get(req.params.matricula);
  res.json(formatarUsuario(usuario));
});

module.exports = router;
module.exports.formatarUsuario = formatarUsuario;
