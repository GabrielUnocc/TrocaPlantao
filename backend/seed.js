// Dados iniciais do banco (gerados com datas relativas a hoje).
const crypto = require('node:crypto');

function hashSenha(senha) {
  return crypto.createHash('sha256').update(senha).digest('hex');
}

function isoDaqui(dias) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

const TURNOS = ['07:00 – 19:00', '19:00 – 07:00'];

const USUARIOS = [
  { id: 'u-gestor', nome: 'Gestor da Área', matricula: 'GES-00001', email: 'gestor@trocaplantao.com', senha: 'gestor123', perfil: 'gestor', equipe: 'Suporte TI', nivel: 'Líder' },
  { id: 'u-1', nome: 'Atendente Teste', matricula: 'MAT-99999', email: 'atendente@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Suporte TI', nivel: 'N2' },
  { id: 'u-2', nome: 'Mariana Alves', matricula: 'MAT-44444', email: 'mariana@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Suporte TI', nivel: 'N2' },
  { id: 'u-3', nome: 'Rafael Lima', matricula: 'MAT-12345', email: 'rafael@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Suporte TI', nivel: 'N2' },
  { id: 'u-4', nome: 'Juliana Torres', matricula: 'MAT-22222', email: 'juliana@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Suporte TI', nivel: 'N1' },
  { id: 'u-5', nome: 'Ana Costa', matricula: 'MAT-67890', email: 'ana@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Atendimento', nivel: 'N1' },
  { id: 'u-6', nome: 'Beatriz Ramos', matricula: 'MAT-77777', email: 'beatriz@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Atendimento', nivel: 'N1' },
  { id: 'u-7', nome: 'Paulo Saraiva', matricula: 'MAT-55555', email: 'paulo@trocaplantao.com', senha: '123456', perfil: 'colaborador', equipe: 'Atendimento', nivel: 'N2' },
];

// Escala em rodízio: cada colaborador trabalha em dias alternados,
// com turnos diferentes, de 20 dias atrás até 30 dias à frente.
function gerarEscala(usuarios) {
  const plantoes = [];
  const colaboradores = usuarios.filter((u) => u.perfil === 'colaborador');
  for (let dia = -20; dia <= 30; dia++) {
    colaboradores.forEach((u, i) => {
      if ((dia + i) % 2 !== 0) return;
      plantoes.push({
        id: `p-${u.id}-${dia + 20}`,
        usuarioId: u.id,
        data: isoDaqui(dia),
        turno: TURNOS[Math.floor((dia + 20 + i) / 2) % 2],
      });
    });
  }
  return plantoes;
}

function evento(dias, porId, acao, detalhe) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return { em: d.toISOString(), porId, acao, detalhe };
}

function criarBanco() {
  const usuarios = USUARIOS.map(({ senha, ...u }) => ({ ...u, senhaHash: hashSenha(senha) }));
  const plantoes = gerarEscala(usuarios);
  const plantaoDe = (usuarioId, dias) =>
    plantoes.find((p) => p.usuarioId === usuarioId && p.data === isoDaqui(dias));

  const trocas = [];
  function novaTroca(id, solicitanteId, dias, extra) {
    const p = plantaoDe(solicitanteId, dias);
    if (!p) return;
    trocas.push({
      id,
      plantaoId: p.id,
      solicitanteId,
      aceitanteId: null,
      observacao: '',
      status: 'aberta',
      parecerGestor: null,
      criadaEm: evento(-3, solicitanteId).em,
      historico: [evento(-3, solicitanteId, 'criada')],
      ...extra(p),
    });
  }

  // Abertas (aguardando alguém aceitar)
  novaTroca('t-1', 'u-2', 5, () => ({ observacao: 'Consulta médica neste dia.' }));
  novaTroca('t-9', 'u-4', 9, () => ({ observacao: 'Viagem em família.' }));
  novaTroca('t-10', 'u-3', 4, () => ({}));
  novaTroca('t-2', 'u-6', 7, () => ({ observacao: '' }));
  // Aguardando gestor
  novaTroca('t-3', 'u-2', 3, () => ({
    aceitanteId: 'u-3',
    status: 'aguardando_gestor',
    observacao: 'Casamento de um familiar.',
    historico: [evento(-3, 'u-2', 'criada'), evento(-1, 'u-3', 'aceita')],
  }));
  novaTroca('t-4', 'u-5', 2, () => ({
    aceitanteId: 'u-6',
    status: 'aguardando_gestor',
    historico: [evento(-2, 'u-5', 'criada'), evento(-1, 'u-6', 'aceita')],
  }));
  // Do Atendente Teste (para demonstrar o fluxo do colaborador)
  novaTroca('t-5', 'u-1', 8, () => ({ observacao: 'Prova da faculdade.' }));
  // Já decididas
  novaTroca('t-6', 'u-4', -5, () => ({
    aceitanteId: 'u-1',
    status: 'aprovada',
    historico: [evento(-10, 'u-4', 'criada'), evento(-9, 'u-1', 'aceita'), evento(-8, 'u-gestor', 'aprovada')],
  }));
  novaTroca('t-7', 'u-7', -4, () => ({
    aceitanteId: 'u-6',
    status: 'aprovada_com_ressalvas',
    parecerGestor: 'Aprovada, mas evitar trocas em semana de fechamento.',
    historico: [
      evento(-9, 'u-7', 'criada'),
      evento(-8, 'u-6', 'aceita'),
      evento(-7, 'u-gestor', 'aprovada_com_ressalvas', 'Aprovada, mas evitar trocas em semana de fechamento.'),
    ],
  }));
  novaTroca('t-8', 'u-1', -2, () => ({
    aceitanteId: 'u-4',
    status: 'reprovada',
    parecerGestor: 'Cobertura insuficiente no turno.',
    historico: [
      evento(-8, 'u-1', 'criada'),
      evento(-7, 'u-4', 'aceita'),
      evento(-6, 'u-gestor', 'reprovada', 'Cobertura insuficiente no turno.'),
    ],
  }));

  // Trocas já aprovadas mudam a escala
  for (const t of trocas) {
    if (t.status === 'aprovada' || t.status === 'aprovada_com_ressalvas') {
      plantoes.find((p) => p.id === t.plantaoId).usuarioId = t.aceitanteId;
    }
  }

  return { usuarios, plantoes, trocas, tokens: {} };
}

module.exports = { criarBanco, hashSenha };
