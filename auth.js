const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { formatarUsuario } = require('./usuarios');

const router = express.Router();

const NIVEIS = ['N1', 'N2', 'N3', 'Líder'];

// POST /auth/login
router.post('/login', (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha' });
  }

  const usuario = db
    .prepare('SELECT * FROM usuarios WHERE email = ?')
    .get(email.trim().toLowerCase());

  if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }

  res.json(formatarUsuario(usuario));
});

// POST /auth/cadastro
router.post('/cadastro', (req, res) => {
  const { nome, matricula, email, senha, nivel, equipe } = req.body;

  if (!nome || !matricula || !email || !senha || !nivel || !equipe) {
    return res.status(400).json({ erro: 'Preencha todos os campos' });
  }
  if (!NIVEIS.includes(nivel)) {
    return res.status(400).json({ erro: 'Nível inválido' });
  }
  if (senha.length < 6) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
  }

  const emailFormatado = email.trim().toLowerCase();
  const matriculaFormatada = matricula.trim().toUpperCase();

  const existe = db
    .prepare('SELECT id FROM usuarios WHERE email = ? OR matricula = ?')
    .get(emailFormatado, matriculaFormatada);
  if (existe) {
    return res.status(409).json({ erro: 'E-mail ou matrícula já cadastrados' });
  }

  const resultado = db
    .prepare(
      `INSERT INTO usuarios (nome, matricula, email, senha, nivel, equipe)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(nome.trim(), matriculaFormatada, emailFormatado, bcrypt.hashSync(senha, 8), nivel, equipe);

  const novo = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(resultado.lastInsertRowid);
  res.status(201).json(formatarUsuario(novo));
});

module.exports = router;
