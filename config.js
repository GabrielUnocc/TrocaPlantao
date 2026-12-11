const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /config -> limite de trocas por mes
router.get('/', (req, res) => {
  const linha = db.prepare("SELECT valor FROM config WHERE chave = 'limite_mensal'").get();
  res.json({ limiteMensal: Number(linha ? linha.valor : 3) });
});

// PUT /config
router.put('/', (req, res) => {
  const limite = Number(req.body.limiteMensal);

  if (!Number.isInteger(limite) || limite < 1 || limite > 10) {
    return res.status(400).json({ erro: 'O limite precisa ser entre 1 e 10' });
  }

  db.prepare(
    "INSERT INTO config (chave, valor) VALUES ('limite_mensal', ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor"
  ).run(String(limite));

  res.json({ limiteMensal: limite });
});

module.exports = router;
