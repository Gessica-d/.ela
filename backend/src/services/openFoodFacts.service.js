//servico de consulta do backend
require('dotenv').config();
const axios = require('axios');

const cabecalhos = {
  'User-Agent': process.env.OFF_USER_AGENT || 'ELA/1.0 (contato-nao-configurado)',
};
const tempoLimite = Number(process.env.OFF_TIMEOUT_MS) || 8000;

// Cliente para consultar um produto pelo codigo de barras
const clienteOff = axios.create({
  baseURL: process.env.OFF_BASE_URL || 'https://world.openfoodfacts.org',
  timeout: tempoLimite,
  headers: cabecalhos,
});

// Cliente para a busca por nome (servico Search-a-licious)
const clienteBusca = axios.create({
  baseURL: process.env.OFF_SEARCH_URL || 'https://search.openfoodfacts.org',
  timeout: tempoLimite,
  headers: cabecalhos,
});

// Campos que a lista de resultados precisa (todos existem no indice)
const CAMPOS_BUSCA =
  'code,product_name,product_name_en,brands,countries,image_front_small_url,image_small_url';

// Erro proprio do ELA: carrega a mensagem, o status HTTP e um codigo
class ErroOpenFoodFacts extends Error {
  constructor(mensagem, status, codigo) {
    super(mensagem);
    this.name = 'ErroOpenFoodFacts';
    this.status = status;
    this.codigo = codigo;
  }
}

// Codigo de barras: so numeros, de 8 a 14 digitos
function validarCodigoDeBarras(codigo) {
  const limpo = String(codigo || '').trim();
  if (!/^\d{8,14}$/.test(limpo)) {
    throw new ErroOpenFoodFacts(
      'Código de barras inválido. Use de 8 a 14 números.',
      400,
      'CODIGO_INVALIDO'
    );
  }
  return limpo;
}

// Transforma qualquer falha da API em um erro do ELA com mensagem clara
function traduzirErro(erro) {
  if (erro instanceof ErroOpenFoodFacts) return erro;

  if (erro.response) {
    const status = erro.response.status;
    if (status === 400 || status === 422) {
      return new ErroOpenFoodFacts('Não foi possível interpretar a busca.', 400, 'BUSCA_INVALIDA');
    }
    if (status === 404) {
      return new ErroOpenFoodFacts('Produto não encontrado na Open Food Facts.', 404, 'PRODUTO_NAO_ENCONTRADO');
    }
    if (status === 429) {
      return new ErroOpenFoodFacts('Muitas consultas em pouco tempo. Tente novamente em instantes.', 503, 'LIMITE_EXCEDIDO');
    }
    if (status >= 500) {
      return new ErroOpenFoodFacts('A Open Food Facts está indisponível no momento.', 503, 'OFF_INDISPONIVEL');
    }
    return new ErroOpenFoodFacts('Não foi possível consultar a Open Food Facts.', 502, 'OFF_ERRO');
  }

  if (erro.code === 'ECONNABORTED' || erro.code === 'ETIMEDOUT') {
    return new ErroOpenFoodFacts('A Open Food Facts demorou demais para responder.', 504, 'OFF_TEMPO_ESGOTADO');
  }

  return new ErroOpenFoodFacts('Sem conexão com a Open Food Facts.', 503, 'OFF_SEM_CONEXAO');
}

// Consulta um produto pelo codigo de barras e devolve os dados brutos da OFF
async function buscarProdutoPorCodigo(codigo, opcoes = {}) {
  const codigoLimpo = validarCodigoDeBarras(codigo);

  try {
    const resposta = await clienteOff.get(`/api/v3/product/${codigoLimpo}`, {
      params: {
        lc: 'pt',
        cc: 'br',
        tags_lc: 'pt',
        ...(opcoes.campos ? { fields: opcoes.campos } : {}),
      },
    });

    if (!resposta.data || !resposta.data.product) {
      throw new ErroOpenFoodFacts('Produto não encontrado na Open Food Facts.', 404, 'PRODUTO_NAO_ENCONTRADO');
    }

    return resposta.data.product;
  } catch (erro) {
    throw traduzirErro(erro);
  }
}

// Busca produtos pelo nome, so os vendidos no Brasil
async function buscarProdutosPorNome(termo, opcoes = {}) {
  // Deixa so letras, numeros e espacos, para o usuario nao quebrar a consulta
  const texto = String(termo || '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (texto.length < 2) {
    throw new ErroOpenFoodFacts('Digite pelo menos 2 letras para buscar.', 400, 'BUSCA_CURTA');
  }

  const pagina = Math.max(Number(opcoes.pagina) || 1, 1);
  const tamanho = Math.min(Math.max(Number(opcoes.tamanho) || 20, 1), 50);

  try {
    const resposta = await clienteBusca.get('/search', {
      params: {
        q: `${texto} countries:"en:brazil"`,
        page: pagina,
        page_size: tamanho,
        langs: 'pt,en',
        fields: CAMPOS_BUSCA,
      },
    });

    const dados = resposta.data || {};
    return {
      total: dados.count || 0,
      pagina: dados.page || pagina,
      itens: dados.hits || [],
    };
  } catch (erro) {
    throw traduzirErro(erro);
  }
}

module.exports = { buscarProdutoPorCodigo, buscarProdutosPorNome, ErroOpenFoodFacts };