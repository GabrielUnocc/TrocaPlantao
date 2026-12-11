const bcrypt = require('bcryptjs');
const { daqui } = require('./datas');

// dados de exemplo para o app ja abrir com informacao
const usuarios = [
  { nome: 'Gestor', matricula: 'GES-00001', email: 'gestor@trocaplantao.com', senha: 'gestor123', perfil: 'gestor' },
  { nome: 'Atendente Teste', matricula: 'MAT-99999', email: 'atendente@trocaplantao.com', senha: 'atendente123', nivel: 'N2', equipe: 'Suporte TI', anteriores: 1 },
  { nome: 'Mariana Alves', matricula: 'MAT-44444', nivel: 'N2', equipe: 'Suporte TI', anteriores: 2 },
  { nome: 'Rafael Lima', matricula: 'MAT-12345', nivel: 'N2', equipe: 'Suporte TI', anteriores: 0 },
  { nome: 'Juliana Torres', matricula: 'MAT-22222', nivel: 'N2', equipe: 'Suporte TI', anteriores: 3 },
  { nome: 'Ana Costa', matricula: 'MAT-67890', nivel: 'N1', equipe: 'Atendimento ao Cliente', anteriores: 1 },
  { nome: 'Fernando Souza', matricula: 'MAT-33333', nivel: 'N1', equipe: 'Atendimento ao Cliente', status: 'ferias', retorno: daqui(12) },
  { nome: 'Beatriz Ramos', matricula: 'MAT-77777', nivel: 'N1', equipe: 'Atendimento ao Cliente', anteriores: 1 },
  { nome: 'Paulo Saraiva', matricula: 'MAT-55555', nivel: 'N3', equipe: 'Infraestrutura', anteriores: 0 },
  { nome: 'Carla Menezes', matricula: 'MAT-88888', nivel: 'N3', equipe: 'Infraestrutura', status: 'afastado', retorno: daqui(20) },
  { nome: 'Diego Martins', matricula: 'MAT-66666', nivel: 'N3', equipe: 'Infraestrutura', anteriores: 1 },
];

// [solicitante, substituto, nivel, equipe, diaTurno, turno, diaDesejado, turnoDesejado, status, diaSolicitada, diaDecidida, motivo]
const trocas = [
  // trocas abertas que aparecem no feed
  ['MAT-12345', null, 'N2', 'Suporte TI', 3, '07:00 – 19:00', 6, 'Qualquer turno', 'aberta', -1],
  ['MAT-67890', null, 'N1', 'Atendimento ao Cliente', 5, '19:00 – 07:00', 7, 'Qualquer turno', 'aberta', -1],
  ['MAT-55555', null, 'N3', 'Infraestrutura', 8, '07:00 – 19:00', 10, 'Qualquer turno', 'aberta', 0],
  ['MAT-22222', null, 'N2', 'Suporte TI', 12, '19:00 – 07:00', 14, 'Qualquer turno', 'aberta', 0],
  ['MAT-77777', null, 'N1', 'Atendimento ao Cliente', 15, '07:00 – 19:00', 17, 'Qualquer turno', 'aberta', 0],
  // trocas do Atendente Teste
  ['MAT-99999', 'MAT-44444', 'N2', 'Suporte TI', 4, '07:00 – 19:00', 8, 'Qualquer turno', 'negociacao', -2],
  ['MAT-99999', null, 'N2', 'Suporte TI', 11, '19:00 – 07:00', 13, 'Qualquer turno', 'aberta', -1],
  // trocas que estao com o gestor
  ['MAT-99999', 'MAT-44444', 'N2', 'Suporte TI', 1, '07:00 – 19:00', 4, '07:00 – 19:00', 'pendente', -2],
  ['MAT-12345', 'MAT-22222', 'N2', 'Suporte TI', 6, '07:00 – 19:00', 9, '19:00 – 07:00', 'pendente', -1],
  ['MAT-67890', 'MAT-33333', 'N1', 'Atendimento ao Cliente', 2, '19:00 – 07:00', 5, '19:00 – 07:00', 'pendente', -3],
  ['MAT-77777', 'MAT-67890', 'N1', 'Atendimento ao Cliente', 10, '07:00 – 19:00', 12, '07:00 – 19:00', 'pendente', 0],
  ['MAT-66666', 'MAT-55555', 'N3', 'Infraestrutura', 3, '19:00 – 07:00', 8, '07:00 – 19:00', 'pendente', -1],
  ['MAT-99999', 'MAT-55555', 'N3', 'Infraestrutura', -12, '07:00 – 19:00', -9, '07:00 – 19:00', 'aprovada', -16, -14],
  ['MAT-44444', 'MAT-12345', 'N2', 'Suporte TI', -5, '19:00 – 07:00', -3, '19:00 – 07:00', 'aprovada', -8, -7],
  ['MAT-77777', 'MAT-33333', 'N1', 'Atendimento ao Cliente', -4, '07:00 – 19:00', -1, '07:00 – 19:00', 'recusada', -9, -8, 'Cobertura insuficiente no turno'],
];

function emailPadrao(nome) {
  // "Mariana Alves" -> mariana.alves@trocaplantao.com
  const semAcento = nome.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return semAcento.toLowerCase().replace(' ', '.') + '@trocaplantao.com';
}

function popularBanco(db) {
  const inserirUsuario = db.prepare(`
    INSERT INTO usuarios (nome, matricula, email, senha, perfil, nivel, equipe, status, retorno_em, trocas_anteriores)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of usuarios) {
    inserirUsuario.run(
      u.nome,
      u.matricula,
      u.email || emailPadrao(u.nome),
      bcrypt.hashSync(u.senha || '123456', 8),
      u.perfil || 'atendente',
      u.nivel || null,
      u.equipe || null,
      u.status || 'ativo',
      u.retorno || null,
      u.anteriores || 0
    );
  }

  const idPorMatricula = {};
  for (const row of db.prepare('SELECT id, matricula FROM usuarios').all()) {
    idPorMatricula[row.matricula] = row.id;
  }

  const inserirTroca = db.prepare(`
    INSERT INTO trocas (solicitante_id, substituto_id, nivel, equipe, data_turno, turno, data_desejada,
      turno_desejado, status, solicitada_em, decidida_em, motivo_recusa)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const t of trocas) {
    inserirTroca.run(
      idPorMatricula[t[0]],
      t[1] ? idPorMatricula[t[1]] : null,
      t[2],
      t[3],
      daqui(t[4]),
      t[5],
      daqui(t[6]),
      t[7],
      t[8],
      daqui(t[9]),
      t[10] !== undefined ? daqui(t[10]) : null,
      t[11] || null
    );
  }

  db.prepare("INSERT INTO config (chave, valor) VALUES ('limite_mensal', '3')").run();
}

module.exports = { popularBanco };
