const Perfil = require('../models/perfil.model');
const { FILTROS, buscarFiltro } = require('../constants/filtros');
const { NUTRIENTES, buscarNutriente } = require('../constants/nutrientes');
const { OBJETIVOS, buscarObjetivo } = require('../constants/objetivos');

function responderErro(res, status, codigo, mensagem) {
  return res.status(status).json({ erro: codigo, mensagem });
}

// Confere tudo o que veio no corpo do pedido.
// Devolve { falha: [codigo, mensagem] } ou { dados: {...} } ja limpo.
function validarPerfil(corpo) {
  const objetivo = corpo.objetivo === undefined ? 'sem_objetivo' : corpo.objetivo;
  if (!buscarObjetivo(objetivo)) {
    return { falha: ['OBJETIVO_INVALIDO', 'Objetivo inválido.'] };
  }

  // Filtros
  const filtrosEnviados = corpo.filtros === undefined ? [] : corpo.filtros;
  if (!Array.isArray(filtrosEnviados)) {
    return { falha: ['FILTROS_INVALIDOS', 'Envie os filtros como uma lista.'] };
  }

  const filtros = [];
  const filtrosVistos = new Set();
  for (const codigo of filtrosEnviados) {
    const filtro = buscarFiltro(codigo);
    if (!filtro) {
      return { falha: ['FILTRO_INVALIDO', `Filtro desconhecido: ${String(codigo).slice(0, 50)}`] };
    }
    if (filtrosVistos.has(filtro.codigo)) continue; // repetido: ignora
    filtrosVistos.add(filtro.codigo);
    filtros.push({ codigo: filtro.codigo, tipo: filtro.tipo });
  }

  // Limites
  const limitesEnviados = corpo.limites === undefined ? [] : corpo.limites;
  if (!Array.isArray(limitesEnviados)) {
    return { falha: ['LIMITES_INVALIDOS', 'Envie os limites como uma lista.'] };
  }

  const limites = [];
  const nutrientesVistos = new Set();
  for (const item of limitesEnviados) {
    if (!item || typeof item !== 'object') {
      return { falha: ['LIMITE_INVALIDO', 'Limite em formato inválido.'] };
    }

    const nutriente = buscarNutriente(item.nutriente);
    if (!nutriente) {
      return { falha: ['NUTRIENTE_INVALIDO', `Nutriente desconhecido: ${String(item.nutriente).slice(0, 50)}`] };
    }
    if (nutrientesVistos.has(nutriente.codigo)) {
      return { falha: ['NUTRIENTE_REPETIDO', `Limite repetido para ${nutriente.nome}.`] };
    }
    nutrientesVistos.add(nutriente.codigo);

    let valor = item.valor;
    if (valor === undefined || valor === null || valor === '') {
      valor = null;
    } else {
      valor = Number(valor);
      if (!Number.isFinite(valor) || valor < 0 || valor > 100000) {
        return { falha: ['VALOR_INVALIDO', `Valor inválido para ${nutriente.nome}.`] };
      }
      valor = Math.round(valor * 100) / 100;
    }

    const ativo = item.ativo === undefined ? true : item.ativo === true;
    if (ativo && valor === null) {
      return { falha: ['LIMITE_SEM_VALOR', `Informe um valor para ${nutriente.nome} ou desligue o limite.`] };
    }

    limites.push({ nutriente: nutriente.codigo, valor, ativo });
  }

  return { dados: { objetivo, filtros, limites } };
}

// Formato que o app recebe
function formatar(perfil) {
  if (!perfil) {
    return { existe: false, objetivo: 'sem_objetivo', filtros: [], limites: [], atualizadoEm: null };
  }
  return {
    existe: true,
    objetivo: perfil.objetivo,
    filtros: perfil.filtros.map((filtro) => filtro.codigo),
    limites: perfil.limites,
    atualizadoEm: perfil.atualizadoEm,
  };
}

// GET /perfil/opcoes
function opcoes(req, res) {
  return res.json({
    objetivos: OBJETIVOS,
    filtros: FILTROS.map(({ codigo, nome, tipo }) => ({ codigo, nome, tipo })),
    nutrientes: NUTRIENTES,
  });
}

// GET /perfil
async function obter(req, res) {
  try {
    const perfil = await Perfil.buscarPorUsuario(req.usuario.id);
    return res.json(formatar(perfil));
  } catch (e) {
    console.error(e);
    return responderErro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

// PUT /perfil  (cria ou atualiza)
async function salvar(req, res) {
  try {
    const { falha, dados } = validarPerfil(req.body || {});
    if (falha) return responderErro(res, 400, falha[0], falha[1]);

    const { criado } = await Perfil.salvar(req.usuario.id, dados);
    const perfil = await Perfil.buscarPorUsuario(req.usuario.id);

    return res.status(criado ? 201 : 200).json(formatar(perfil));
  } catch (e) {
    console.error(e);
    return responderErro(res, 500, 'ERRO_INTERNO', 'Erro inesperado no servidor.');
  }
}

module.exports = { opcoes, obter, salvar };