require('dotenv').config();
const { buscarProdutoPorCodigo } = require('../src/services/openFoodFacts.service');

async function testar(codigo) {
  console.log(`\n--- Testando: ${codigo} ---`);
  try {
    const produto = await buscarProdutoPorCodigo(codigo);
    console.log('Nome:', produto.product_name);
    console.log('Marca:', produto.brands);
    console.log('Quantidade de campos recebidos:', Object.keys(produto).length);
  } catch (erro) {
    console.log('Erro tratado:', erro.codigo, '-', erro.message, `(status ${erro.status})`);
  }
}

(async () => {
  await testar('3017620422003');
  await testar('0000000000000');
  await testar('abc');
})();