require('dotenv').config({ quiet: true });
const { buscarProdutosPorNome, buscarProdutoPorCodigo } = require('../src/services/openFoodFacts.service');
const { normalizarItemBusca, normalizarDetalhe } = require('../src/services/fichaProduto.service');

(async () => {
  try {
    console.log('=== BUSCA POR NOME ===');
    const busca = await buscarProdutosPorNome('molho de tomate', { tamanho: 3 });
    console.log('Total:', busca.total);
    console.log(busca.itens.map(normalizarItemBusca));

    console.log('\n=== FICHA DO PRODUTO ===');
    const codigo = '3017620422003';
    const bruto = await buscarProdutoPorCodigo(codigo);
    console.log(JSON.stringify(normalizarDetalhe(bruto, codigo), null, 2));
  } catch (erro) {
    console.log('Erro:', erro.codigo || erro.name, '-', erro.message);
  }

  console.log('\n=== BUSCA INVALIDA ===');
  try {
    await buscarProdutosPorNome('!!');
  } catch (erro) {
    console.log('Erro tratado:', erro.codigo, '-', erro.message, `(status ${erro.status})`);
  }
})();