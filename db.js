const path = require('path');
const Database = require('better-sqlite3');
const { popularBanco } = require('./seed');

const arquivo = process.env.DB_PATH || path.join(__dirname, '..', 'trocaplantao.db');
const db = new Database(arquivo);

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    matricula TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL DEFAULT 'atendente',
    nivel TEXT,
    equipe TEXT,
    status TEXT NOT NULL DEFAULT 'ativo',
    retorno_em TEXT,
    trocas_anteriores INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS trocas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    solicitante_id INTEGER NOT NULL REFERENCES usuarios(id),
    substituto_id INTEGER REFERENCES usuarios(id),
    equipe TEXT NOT NULL,
    nivel TEXT NOT NULL,
    data_turno TEXT NOT NULL,
    turno TEXT NOT NULL,
    data_desejada TEXT NOT NULL,
    turno_desejado TEXT NOT NULL DEFAULT 'Qualquer turno',
    observacao TEXT,
    status TEXT NOT NULL DEFAULT 'aberta',
    motivo_recusa TEXT,
    solicitada_em TEXT NOT NULL,
    decidida_em TEXT
  );

  CREATE TABLE IF NOT EXISTS config (
    chave TEXT PRIMARY KEY,
    valor TEXT NOT NULL
  );
`);

// se o banco estiver vazio, coloca os dados de exemplo
const total = db.prepare('SELECT COUNT(*) AS total FROM usuarios').get().total;
if (total === 0) {
  popularBanco(db);
  console.log('Banco criado com os dados de exemplo');
}

module.exports = db;
