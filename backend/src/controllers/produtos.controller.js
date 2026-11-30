const {
  buscarProdutosPorNome,
  buscarProdutoPorCodigo,
  ErroOpenFoodFacts,
} = require('../services/openFoodFacts.service');
const { normalizarItemBusca, normalizarDetalhe } = require('../services/fichaProduto.service');
const CacheEmMemoria = require('../services/cache.service');

// Buscas valem 10 minutos. Fichas de produto valem 1 hora
const cacheBusca = new CacheEmMemoria(10 * 60 * 1000);
const cacheDetalhe = new CacheEmMemoria(60 * 60 * 1000);

// Converte um erro em resposta HTTP
function responderErro(res, erro) {
  if (erro instanceof ErroOpenFoodFacts) {
    return res.status(erro.status).json({ erro: erro.codigo, mensagem: erro.message });
  }
  console.error(erro);
  return res.status(500).json({ erro: 'ERRO_INTERNO', mensagem: 'Erro inesperado no servidor.' });
}

// GET /produtos/busca?q=molho de tomate&pagina=1&tamanho=20
async function buscar(req, res) {
  try {
    const termo = String(req.query.q || '').trim();
    const pagina = Number(req.query.pagina) || 1;
    const tamanho = Number(req.query.tamanho) || 20;
    const chave = `busca:${termo.toLowerCase()}:${pagina}:${tamanho}`;

    const resultado = await cacheBusca.obterOuBuscar(chave, async () => {
      console.log(`[OFF] Consultando a busca: "${termo}"`);
      const dados = await buscarProdutosPorNome(termo, { pagina, tamanho });
      return {
        total: dados.total,
        pagina: dados.pagina,
        itens: dados.itens.map(normalizarItemBusca),
      };
    });

    return res.json(resultado);
  } catch (erro) {
    return responderErro(res, erro);
  }
}

// GET /produtos/3017620422003
async function detalhar(req, res) {
  try {
    const codigo = String(req.params.codigo || '').trim();

    const ficha = await cacheDetalhe.obterOuBuscar(`produto:${codigo}`, async () => {
      console.log(`[OFF] Consultando o produto: ${codigo}`);
      const bruto = await buscarProdutoPorCodigo(codigo);
      return normalizarDetalhe(bruto, codigo);
    });

    return res.json(ficha);
  } catch (erro) {
    return responderErro(res, erro);
  }
}

module.exports = { buscar, detalhar };