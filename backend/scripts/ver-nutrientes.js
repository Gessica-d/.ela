require('dotenv').config();
const { buscarProdutoPorCodigo } = require('../src/services/openFoodFacts.service');

(async () => {
  const produto = await buscarProdutoPorCodigo('3017620422003');

  const n = produto.nutriments || {};
  const chaves = Object.keys(n).filter((k) => k.endsWith('_100g'));
  console.log('--- nutriments (_100g) ---');
  chaves.forEach((k) => console.log(' ', k, '=', n[k]));

  console.log('\n--- campo nutrition ---');
  console.log(produto.nutrition ? Object.keys(produto.nutrition) : 'o campo não existe');

  console.log('\n--- alérgenos e análise ---');
  console.log(produto.allergens_tags);
  console.log(produto.ingredients_analysis_tags);

  console.log('\n--- textos e imagens ---');
  console.log('product_name:', produto.product_name);
  console.log('ingredients_text:', (produto.ingredients_text || '').slice(0, 80));
  console.log('image_front_small_url:', produto.image_front_small_url);
  console.log('image_front_url:', produto.image_front_url);
})();