// Backend do TrocaPlantão — API REST em Node.js puro (sem dependências).
// As regras de negócio (REGRAS_DE_NEGOCIO.md) são validadas aqui, no servidor.
//
//   node server.js            → sobe em http://0.0.0.0:3333
//   node server.js --reset    → recria o banco com os dados iniciais

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { criarBanco, hashSenha, padraoDoIndice, plantaoAutomatico } = require('./seed');
const { TURNOS, somarDiasIso, diferencaDias, motivoBloqueio, jaComecou } = require('./jornada');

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
db.registrosEscala ??= [];
db.plantoesRemovidos ??= [];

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
function buscarPlantao(id) {
  // Plantões removidos da escala continuam visíveis no histórico das trocas antigas
  return db.plantoes.find((p) => p.id === id) || db.plantoesRemovidos.find((p) => p.id === id);
}

function trocaCompleta(t) {
  const plantao = buscarPlantao(t.plantaoId);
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

function registrarEscala(gestor, acao, plantao, motivo) {
  db.registrosEscala.push({
    em: new Date().toISOString(),
    porId: gestor.id,
    acao,
    usuarioId: plantao.usuarioId,
    data: plantao.data,
    turno: plantao.turno,
    motivo: motivo || undefined,
  });
}

// ---------- Escala automática (RN15) ----------
// Mantém a escala 12x36 de cada colaborador gerada até 30 dias à frente.
// Dias já gerados não são recriados: se o gestor removeu um plantão, ele continua removido.
const DIAS_GERADOS = 30;

function estenderEscala(usuario) {
  if (usuario.perfil !== 'colaborador' || !usuario.escalaPadrao) return 0;
  const limite = somarDiasIso(hojeIso(), DIAS_GERADOS);
  let dia = usuario.escalaGeradaAte ? somarDiasIso(usuario.escalaGeradaAte, 1) : usuario.escalaPadrao.inicio;
  if (dia < hojeIso()) dia = hojeIso();
  let criados = 0;
  for (; dia <= limite; dia = somarDiasIso(dia, 1)) {
    const dias = diferencaDias(usuario.escalaPadrao.inicio, dia);
    if (dias < 0 || dias % 2 !== 0) continue;
    const plantao = plantaoAutomatico(usuario.id, dia, usuario.escalaPadrao.turno);
    // Se o gestor já colocou a pessoa em algo que conflita, a regra vence a geração automática
    if (!motivoBloqueio(db.plantoes, usuario.id, plantao) && !db.plantoes.some((p) => p.id === plantao.id)) {
      db.plantoes.push(plantao);
      criados++;
    }
  }
  usuario.escalaGeradaAte = limite;
  return criados;
}

function estenderEscalas() {
  const total = db.usuarios.reduce((soma, u) => soma + estenderEscala(u), 0);
  if (total) salvar();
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
  // RN15: quem entra já recebe a escala 12x36 a partir de amanhã
  const indice = db.usuarios.filter((u) => u.perfil === 'colaborador').length;
  usuario.escalaPadrao = padraoDoIndice(indice, 1);
  db.usuarios.push(usuario);
  estenderEscala(usuario);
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
      // Avisa o app quando o colaborador não pode aceitar (RN04 + regras de jornada)
      if (usuario.perfil === 'colaborador' && t.status === 'aberta' && completa.plantao) {
        completa.bloqueio = motivoBloqueio(db.plantoes, usuario.id, completa.plantao);
      }
      return completa;
    })
    .sort((a, b) => (a.plantao?.data ?? '').localeCompare(b.plantao?.data ?? ''));
});

rota('GET', '/trocas/:id', ({ usuario, params }) => {
  const troca = buscarTroca(params.id);
  const completa = trocaCompleta(troca);
  // O gestor já vê, antes de decidir, se aprovar violaria a escala de quem aceitou
  if (usuario.perfil === 'gestor' && troca.status === 'aguardando_gestor' && completa.plantao) {
    completa.bloqueioAprovacao = motivoBloqueio(db.plantoes, troca.aceitanteId, completa.plantao);
  }
  // O colaborador vê, antes de aceitar, se a escala dele permite cobrir o plantão
  if (usuario.perfil === 'colaborador' && troca.status === 'aberta' && troca.solicitanteId !== usuario.id && completa.plantao) {
    completa.bloqueio = motivoBloqueio(db.plantoes, usuario.id, completa.plantao);
  }
  return completa;
});

// RN01 + RN02
rota('POST', '/trocas', ({ usuario, corpo }) => {
  exigirPerfil(usuario, 'colaborador');
  const plantao = db.plantoes.find((p) => p.id === corpo.plantaoId);
  if (!plantao || plantao.usuarioId !== usuario.id) throw new ErroHttp(400, 'Escolha um plantão seu.');
  if (jaComecou(plantao)) throw new ErroHttp(400, 'Não é possível trocar um plantão que já começou.');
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
  if (jaComecou(plantao)) throw new ErroHttp(409, 'Este plantão já começou.');
  const motivo = motivoBloqueio(db.plantoes, usuario.id, plantao);
  if (motivo) throw new ErroHttp(409, `Você não pode cobrir este plantão. ${motivo}`);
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
    if (!plantao || jaComecou(plantao)) throw new ErroHttp(409, 'O plantão já começou; reprove a troca.');
    // A escala pode ter mudado depois do aceite: as regras são conferidas de novo
    const motivo = motivoBloqueio(db.plantoes, troca.aceitanteId, plantao);
    if (motivo) {
      throw new ErroHttp(409, `Aprovar violaria a escala de ${resumoUsuario(troca.aceitanteId).nome}. ${motivo}`);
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
function validarData(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) throw new ErroHttp(400, 'Data inválida. Use AAAA-MM-DD.');
  return data;
}

function trocaAtivaDoPlantao(plantaoId) {
  return db.trocas.find((t) => t.plantaoId === plantaoId && STATUS_ATIVOS.includes(t.status));
}

rota('GET', '/escala', ({ usuario, query }) => {
  exigirPerfil(usuario, 'gestor');
  const data = validarData(query.data || hojeIso());
  return db.plantoes
    .filter((p) => p.data === data)
    .map((p) => {
      const troca = db.trocas.find(
        (t) => t.plantaoId === p.id && (t.status === 'aprovada' || t.status === 'aprovada_com_ressalvas')
      );
      const emTroca = trocaAtivaDoPlantao(p.id);
      return {
        plantaoId: p.id,
        data: p.data,
        turno: p.turno,
        origem: p.origem || 'automatica',
        colaborador: resumoUsuario(p.usuarioId),
        // Se o plantão veio de uma troca aprovada, mostra quem era o titular
        cobrindo: troca ? resumoUsuario(troca.solicitanteId) : null,
        emTroca: Boolean(emTroca),
        podeRemover: !jaComecou(p) && !emTroca,
      };
    })
    .sort((a, b) => a.turno.localeCompare(b.turno) || a.colaborador.nome.localeCompare(b.colaborador.nome));
});

// RN19 — quem o gestor pode escalar em uma data/turno (com o motivo de quem não pode)
rota('GET', '/escala/candidatos', ({ usuario, query }) => {
  exigirPerfil(usuario, 'gestor');
  const data = validarData(query.data);
  const turno = query.turno;
  if (!TURNOS.includes(turno)) throw new ErroHttp(400, 'Turno inválido.');
  const encerrado = jaComecou({ data, turno });
  return db.usuarios
    .filter((u) => u.perfil === 'colaborador')
    .map((u) => ({
      ...resumoUsuario(u.id),
      bloqueio: encerrado ? 'Este turno já começou.' : motivoBloqueio(db.plantoes, u.id, { data, turno }),
    }))
    .sort((a, b) => a.equipe.localeCompare(b.equipe) || Number(Boolean(a.bloqueio)) - Number(Boolean(b.bloqueio)) || a.nome.localeCompare(b.nome));
});

// RN19 — gestor escala um colaborador
rota('POST', '/escala', ({ usuario, corpo }) => {
  exigirPerfil(usuario, 'gestor');
  const data = validarData(corpo.data);
  const turno = corpo.turno;
  if (!TURNOS.includes(turno)) throw new ErroHttp(400, 'Turno inválido.');
  const colaborador = db.usuarios.find((u) => u.id === corpo.usuarioId && u.perfil === 'colaborador');
  if (!colaborador) throw new ErroHttp(400, 'Escolha um colaborador.');
  if (jaComecou({ data, turno })) throw new ErroHttp(400, 'Não é possível escalar em um turno que já começou.');
  if (diferencaDias(hojeIso(), data) > 90) throw new ErroHttp(400, 'Só é possível escalar até 90 dias à frente.');
  const motivo = motivoBloqueio(db.plantoes, colaborador.id, { data, turno });
  if (motivo) throw new ErroHttp(409, `${colaborador.nome} não pode ser escalado(a). ${motivo}`);
  const plantao = {
    id: 'p-' + crypto.randomUUID(),
    usuarioId: colaborador.id,
    data,
    turno,
    origem: 'gestor',
    criadoPor: usuario.id,
    criadoEm: new Date().toISOString(),
  };
  db.plantoes.push(plantao);
  registrarEscala(usuario, 'escalou', plantao);
  salvar();
  return plantao;
});

// RN20 — gestor tira um plantão da escala
rota('DELETE', '/escala/:plantaoId', ({ usuario, params, query }) => {
  exigirPerfil(usuario, 'gestor');
  const indice = db.plantoes.findIndex((p) => p.id === params.plantaoId);
  if (indice < 0) throw new ErroHttp(404, 'Plantão não encontrado.');
  const plantao = db.plantoes[indice];
  if (jaComecou(plantao)) throw new ErroHttp(409, 'Não é possível remover um plantão que já começou.');
  if (trocaAtivaDoPlantao(plantao.id)) {
    throw new ErroHttp(409, 'Há uma troca em andamento para este plantão. Decida a troca antes de mexer na escala.');
  }
  db.plantoes.splice(indice, 1);
  db.plantoesRemovidos.push({ ...plantao, removidoEm: new Date().toISOString(), removidoPor: usuario.id });
  registrarEscala(usuario, 'removeu', plantao, String(query.motivo || '').trim());
  salvar();
  return { ok: true };
});

// Registro das alterações manuais na escala
rota('GET', '/escala/registros', ({ usuario }) => {
  exigirPerfil(usuario, 'gestor');
  return db.registrosEscala
    .slice(-50)
    .reverse()
    .map((r) => ({ ...r, por: resumoUsuario(r.porId)?.nome ?? '—', colaborador: resumoUsuario(r.usuarioId) }));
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

estenderEscalas();
setInterval(estenderEscalas, 60 * 60 * 1000); // confere de hora em hora (vira o dia sem reiniciar)

servidor.listen(PORTA, '0.0.0.0', () => {
  console.log(`TrocaPlantão API rodando em http://0.0.0.0:${PORTA}`);
  console.log('Login gestor: gestor@trocaplantao.com / gestor123');
  console.log('Login colaborador: atendente@trocaplantao.com / 123456');
});
