// Backend do TrocaPlantão — API REST em Node.js puro (sem dependências).
// As regras de negócio (REGRAS_DE_NEGOCIO.md) são validadas aqui, no servidor.
//
//   node server.js            → sobe em http://0.0.0.0:3333
//   node server.js --reset    → recria o banco com os dados iniciais

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { criarBanco, hashSenha } = require('./seed');

const PORTA = Number(process.env.PORT) || 3333;
const ARQUIVO_DB = path.join(__dirname, 'data', 'db.json');

// ---------- Persistência (arquivo JSON) ----------

function carregarBanco() {
  if (!process.argv.includes('--reset') && fs.existsSync(ARQUIVO_DB)) {
    return JSON.parse(fs.readFileSync(ARQUIVO_DB, 'utf8'));
  }
  const novo = criarBanco();
  salvar(novo);
  return novo;
}

function salvar(banco = db) {
  fs.mkdirSync(path.dirname(ARQUIVO_DB), { recursive: true });
  fs.writeFileSync(ARQUIVO_DB, JSON.stringify(banco, null, 2));
}

const db = carregarBanco();

// ---------- Utilidades ----------

class ErroHttp extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

const STATUS_ATIVOS = ['aberta', 'aguardando_gestor'];
const DECISOES = ['aprovada', 'aprovada_com_ressalvas', 'reprovada'];

function hojeIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function usuarioPublico(u) {
  if (!u) return null;
  const { senhaHash, ...resto } = u;
  return resto;
}

function resumoUsuario(id) {
  const u = db.usuarios.find((x) => x.id === id);
  return u ? { id: u.id, nome: u.nome, matricula: u.matricula, nivel: u.nivel, equipe: u.equipe } : null;
}

// Monta a troca no formato que o app consome (com plantão e pessoas expandidos)
function trocaCompleta(t) {
  const plantao = db.plantoes.find((p) => p.id === t.plantaoId);
  return {
    ...t,
    plantao: plantao ? { id: plantao.id, data: plantao.data, turno: plantao.turno } : null,
    solicitante: resumoUsuario(t.solicitanteId),
    aceitante: t.aceitanteId ? resumoUsuario(t.aceitanteId) : null,
    historico: t.historico.map((h) => ({ ...h, por: resumoUsuario(h.porId)?.nome ?? '—' })),
  };
}

function registrar(troca, usuario, acao, detalhe) {
  troca.historico.push({ em: new Date().toISOString(), porId: usuario.id, acao, detalhe: detalhe || undefined });
}

function buscarTroca(id) {
  const t = db.trocas.find((x) => x.id === id);
  if (!t) throw new ErroHttp(404, 'Troca não encontrada.');
  return t;
}

function exigirPerfil(usuario, perfil) {
  if (usuario.perfil !== perfil) throw new ErroHttp(403, 'Ação não permitida para o seu perfil.');
}

function trabalhaNoDia(usuarioId, data) {
  return db.plantoes.some((p) => p.usuarioId === usuarioId && p.data === data);
}

// ---------- Rotas ----------

const rotas = [];
function rota(metodo, padrao, handler, { publica = false } = {}) {
  const regex = new RegExp('^' + padrao.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$');
  rotas.push({ metodo, regex, handler, publica });
}

rota('GET', '/health', () => ({ ok: true, agora: new Date().toISOString() }), { publica: true });

// Autenticação
rota('POST', '/auth/login', ({ corpo }) => {
  const email = String(corpo.email || '').trim().toLowerCase();
  const usuario = db.usuarios.find((u) => u.email === email);
  if (!usuario || usuario.senhaHash !== hashSenha(String(corpo.senha || ''))) {
    throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  }
  const token = crypto.randomBytes(24).toString('hex');
  db.tokens[token] = usuario.id;
  salvar();
  return { token, usuario: usuarioPublico(usuario) };
}, { publica: true });

rota('POST', '/auth/register', ({ corpo }) => {
  const nome = String(corpo.nome || '').trim();
  const matricula = String(corpo.matricula || '').trim().toUpperCase();
  const email = String(corpo.email || '').trim().toLowerCase();
  const senha = String(corpo.senha || '');
  const equipe = String(corpo.equipe || '').trim();
  const nivel = String(corpo.nivel || '').trim();
  if (!nome || !matricula || !email || !senha || !equipe || !nivel) {
    throw new ErroHttp(400, 'Preencha todos os campos.');
  }
  if (senha.length < 6) throw new ErroHttp(400, 'A senha precisa ter pelo menos 6 caracteres.');
  if (db.usuarios.some((u) => u.email === email)) throw new ErroHttp(409, 'Este e-mail já está cadastrado.');
  if (db.usuarios.some((u) => u.matricula === matricula)) throw new ErroHttp(409, 'Esta matrícula já está cadastrada.');
  const usuario = {
    id: 'u-' + crypto.randomUUID(),
    nome, matricula, email, equipe, nivel,
    perfil: 'colaborador',
    senhaHash: hashSenha(senha),
  };
  db.usuarios.push(usuario);
  salvar();
  return usuarioPublico(usuario);
}, { publica: true });

rota('POST', '/auth/logout', ({ token }) => {
  delete db.tokens[token];
  salvar();
  return { ok: true };
});

rota('GET', '/me', ({ usuario }) => usuarioPublico(usuario));

rota('GET', '/equipes', () => [...new Set(db.usuarios.filter((u) => u.perfil === 'colaborador').map((u) => u.equipe))], { publica: true });

// Plantões futuros do colaborador que ainda não têm troca ativa (para RN01/RN02)
rota('GET', '/plantoes/meus', ({ usuario }) => {
  const hoje = hojeIso();
  return db.plantoes
    .filter((p) => p.usuarioId === usuario.id && p.data >= hoje)
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((p) => ({
      ...p,
      emTroca: db.trocas.some((t) => t.plantaoId === p.id && STATUS_ATIVOS.includes(t.status)),
    }));
});

// Trocas
rota('GET', '/trocas', ({ usuario, query }) => {
  let lista = db.trocas;
  if (usuario.perfil === 'gestor') {
    if (query.status) lista = lista.filter((t) => t.status === query.status);
  } else if (query.escopo === 'disponiveis') {
    // RN03: trocas abertas de colegas da mesma equipe, com plantão futuro
    const hoje = hojeIso();
    lista = lista.filter((t) => {
      const p = db.plantoes.find((x) => x.id === t.plantaoId);
      const solicitante = db.usuarios.find((u) => u.id === t.solicitanteId);
      return t.status === 'aberta' && t.solicitanteId !== usuario.id &&
        solicitante?.equipe === usuario.equipe && p && p.data >= hoje;
    });
  } else {
    lista = lista.filter((t) => t.solicitanteId === usuario.id || t.aceitanteId === usuario.id);
  }
  return lista
    .map((t) => {
      const completa = trocaCompleta(t);
      // Avisa o app quando o colaborador não pode aceitar por já estar escalado (RN04)
      if (usuario.perfil === 'colaborador' && t.status === 'aberta' && completa.plantao) {
        completa.voceJaTrabalha = trabalhaNoDia(usuario.id, completa.plantao.data);
      }
      return completa;
    })
    .sort((a, b) => (a.plantao?.data ?? '').localeCompare(b.plantao?.data ?? ''));
});

rota('GET', '/trocas/:id', ({ params }) => trocaCompleta(buscarTroca(params.id)));

// RN01 + RN02
rota('POST', '/trocas', ({ usuario, corpo }) => {
  exigirPerfil(usuario, 'colaborador');
  const plantao = db.plantoes.find((p) => p.id === corpo.plantaoId);
  if (!plantao || plantao.usuarioId !== usuario.id) throw new ErroHttp(400, 'Escolha um plantão seu.');
  if (plantao.data < hojeIso()) throw new ErroHttp(400, 'Não é possível trocar um plantão que já passou.');
  if (db.trocas.some((t) => t.plantaoId === plantao.id && STATUS_ATIVOS.includes(t.status))) {
    throw new ErroHttp(409, 'Já existe uma troca ativa para este plantão.');
  }
  const troca = {
    id: 't-' + crypto.randomUUID(),
    plantaoId: plantao.id,
    solicitanteId: usuario.id,
    aceitanteId: null,
    observacao: String(corpo.observacao || '').trim(),
    status: 'aberta',
    parecerGestor: null,
    criadaEm: new Date().toISOString(),
    historico: [],
  };
  registrar(troca, usuario, 'criada');
  db.trocas.push(troca);
  salvar();
  return trocaCompleta(troca);
});

// RN04
rota('POST', '/trocas/:id/aceitar', ({ usuario, params }) => {
  exigirPerfil(usuario, 'colaborador');
  const troca = buscarTroca(params.id);
  const plantao = db.plantoes.find((p) => p.id === troca.plantaoId);
  const solicitante = db.usuarios.find((u) => u.id === troca.solicitanteId);
  if (troca.status !== 'aberta') throw new ErroHttp(409, 'Esta troca não está mais disponível.');
  if (troca.solicitanteId === usuario.id) throw new ErroHttp(400, 'Você não pode aceitar a sua própria troca.');
  if (solicitante.equipe !== usuario.equipe) throw new ErroHttp(403, 'A troca é de outra equipe.');
  if (trabalhaNoDia(usuario.id, plantao.data)) {
    throw new ErroHttp(409, 'Você já está escalado neste dia.');
  }
  troca.aceitanteId = usuario.id;
  troca.status = 'aguardando_gestor';
  registrar(troca, usuario, 'aceita');
  salvar();
  return trocaCompleta(troca);
});

// RN05 (solicitante cancela) + RN06 (quem aceitou desiste) + RN07
rota('POST', '/trocas/:id/cancelar', ({ usuario, params }) => {
  const troca = buscarTroca(params.id);
  if (!STATUS_ATIVOS.includes(troca.status)) {
    throw new ErroHttp(409, 'A troca já foi decidida pelo gestor e não pode mais ser cancelada.');
  }
  if (troca.solicitanteId === usuario.id) {
    troca.status = 'cancelada';
    registrar(troca, usuario, 'cancelada');
  } else if (troca.aceitanteId === usuario.id && troca.status === 'aguardando_gestor') {
    troca.aceitanteId = null;
    troca.status = 'aberta';
    registrar(troca, usuario, 'desistencia');
  } else {
    throw new ErroHttp(403, 'Só quem solicitou ou quem aceitou pode cancelar esta troca.');
  }
  salvar();
  return trocaCompleta(troca);
});

// RN09, RN10, RN11
rota('POST', '/trocas/:id/decisao', ({ usuario, params, corpo }) => {
  exigirPerfil(usuario, 'gestor');
  const troca = buscarTroca(params.id);
  const decisao = corpo.decisao;
  const comentario = String(corpo.comentario || '').trim();
  if (!DECISOES.includes(decisao)) throw new ErroHttp(400, 'Decisão inválida.');
  if (troca.status !== 'aguardando_gestor') throw new ErroHttp(409, 'Só trocas aguardando o gestor podem ser decididas.');
  if (decisao === 'aprovada_com_ressalvas' && !comentario) {
    throw new ErroHttp(400, 'Descreva a ressalva da aprovação.');
  }
  if (decisao !== 'reprovada') {
    const plantao = db.plantoes.find((p) => p.id === troca.plantaoId);
    if (trabalhaNoDia(troca.aceitanteId, plantao.data)) {
      throw new ErroHttp(409, 'Quem aceitou já está escalado neste dia.');
    }
    plantao.usuarioId = troca.aceitanteId;
  }
  troca.status = decisao;
  troca.parecerGestor = comentario || null;
  registrar(troca, usuario, decisao, comentario);
  salvar();
  return trocaCompleta(troca);
});

// RN13 — dashboard do gestor
rota('GET', '/gestor/dashboard', ({ usuario }) => {
  exigirPerfil(usuario, 'gestor');
  const contar = (s) => db.trocas.filter((t) => t.status === s).length;
  const porStatus = {
    aberta: contar('aberta'),
    aguardando_gestor: contar('aguardando_gestor'),
    aprovada: contar('aprovada'),
    aprovada_com_ressalvas: contar('aprovada_com_ressalvas'),
    reprovada: contar('reprovada'),
    cancelada: contar('cancelada'),
  };
  const aprovadas = porStatus.aprovada + porStatus.aprovada_com_ressalvas;
  const decididas = aprovadas + porStatus.reprovada;

  const equipes = [...new Set(db.usuarios.filter((u) => u.perfil === 'colaborador').map((u) => u.equipe))];
  const porEquipe = equipes.map((equipe) => {
    const daEquipe = db.trocas.filter((t) => resumoUsuario(t.solicitanteId)?.equipe === equipe);
    return {
      equipe,
      total: daEquipe.length,
      pendentes: daEquipe.filter((t) => t.status === 'aguardando_gestor').length,
      aprovadas: daEquipe.filter((t) => t.status === 'aprovada' || t.status === 'aprovada_com_ressalvas').length,
      reprovadas: daEquipe.filter((t) => t.status === 'reprovada').length,
    };
  });

  const proximasPendentes = db.trocas
    .filter((t) => t.status === 'aguardando_gestor')
    .map(trocaCompleta)
    .sort((a, b) => a.plantao.data.localeCompare(b.plantao.data))
    .slice(0, 5);

  return {
    total: db.trocas.length,
    porStatus,
    taxaAprovacao: decididas ? Math.round((aprovadas / decididas) * 100) : 0,
    porEquipe,
    proximasPendentes,
    colaboradores: db.usuarios.filter((u) => u.perfil === 'colaborador').length,
    escaladosHoje: db.plantoes.filter((p) => p.data === hojeIso()).length,
  };
});

// RN14 — quem trabalha em um dia
rota('GET', '/escala', ({ usuario, query }) => {
  exigirPerfil(usuario, 'gestor');
  const data = query.data || hojeIso();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) throw new ErroHttp(400, 'Data inválida. Use AAAA-MM-DD.');
  return db.plantoes
    .filter((p) => p.data === data)
    .map((p) => {
      const troca = db.trocas.find(
        (t) => t.plantaoId === p.id && (t.status === 'aprovada' || t.status === 'aprovada_com_ressalvas')
      );
      return {
        plantaoId: p.id,
        data: p.data,
        turno: p.turno,
        colaborador: resumoUsuario(p.usuarioId),
        // Se o plantão veio de uma troca aprovada, mostra quem era o titular
        cobrindo: troca ? resumoUsuario(troca.solicitanteId) : null,
      };
    })
    .sort((a, b) => a.turno.localeCompare(b.turno) || a.colaborador.nome.localeCompare(b.colaborador.nome));
});

// ---------- Servidor HTTP ----------

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let dados = '';
    req.on('data', (c) => {
      dados += c;
      if (dados.length > 1e6) reject(new ErroHttp(413, 'Requisição muito grande.'));
    });
    req.on('end', () => {
      if (!dados) return resolve({});
      try {
        resolve(JSON.parse(dados));
      } catch {
        reject(new ErroHttp(400, 'JSON inválido.'));
      }
    });
  });
}

function responder(res, status, corpo) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(corpo === undefined ? '' : JSON.stringify(corpo));
}

const servidor = http.createServer(async (req, res) => {
  const inicio = Date.now();
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'OPTIONS') return responder(res, 204);
    let params;
    const encontrada = rotas.find((r) => {
      if (r.metodo !== req.method) return false;
      const m = url.pathname.match(r.regex);
      if (m) params = m.groups || {};
      return Boolean(m);
    });
    if (!encontrada) throw new ErroHttp(404, 'Rota não encontrada.');

    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const usuario = db.usuarios.find((u) => u.id === db.tokens[token]);
    if (!encontrada.publica && !usuario) throw new ErroHttp(401, 'Sessão expirada. Faça login novamente.');

    const corpo = req.method === 'POST' || req.method === 'PUT' ? await lerCorpo(req) : {};
    const resultado = await encontrada.handler({
      usuario, token, params, corpo, query: Object.fromEntries(url.searchParams),
    });
    responder(res, 200, resultado);
    console.log(`${req.method} ${url.pathname} 200 ${Date.now() - inicio}ms`);
  } catch (erro) {
    const status = erro instanceof ErroHttp ? erro.status : 500;
    if (status === 500) console.error(erro);
    responder(res, status, { erro: status === 500 ? 'Erro interno no servidor.' : erro.message });
    console.log(`${req.method} ${url.pathname} ${status} ${Date.now() - inicio}ms`);
  }
});

servidor.listen(PORTA, '0.0.0.0', () => {
  console.log(`TrocaPlantão API rodando em http://0.0.0.0:${PORTA}`);
  console.log('Login gestor: gestor@trocaplantao.com / gestor123');
  console.log('Login colaborador: atendente@trocaplantao.com / 123456');
});
