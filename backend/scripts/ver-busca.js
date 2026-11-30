require('dotenv').config({ quiet: true });
const axios = require('axios');

const URL_BUSCA = 'https://search.openfoodfacts.org/search';

async function buscar(q) {
  const resposta = await axios.get(URL_BUSCA, {
    params: { q, page_size: 3, langs: 'pt,en' },
    headers: { 'User-Agent': process.env.OFF_USER_AGENT },
    timeout: 10000,
  });
  return resposta.data;
}

function descricaoDoErro(erro) {
  if (erro.response && erro.response.data && erro.response.data.errors) {
    return erro.response.data.errors.map((e) => e.description).join(' | ');
  }
  return erro.response ? `status ${erro.response.status}` : erro.code;
}

(async () => {
  console.log('=== PARTE 1: busca sem filtro ===');
  try {
    const dados = await buscar('molho de tomate');
    const lista = dados.hits || [];
    console.log('Chaves da resposta:', Object.keys(dados));
    console.log('Resultados:', lista.length, '| total:', dados.count);

    if (lista.length > 0) {
      console.log('\nCampos do primeiro resultado:', Object.keys(lista[0]));
      lista.forEach((p, i) => {
        console.log(`\n#${i + 1}`, {
          code: p.code,
          product_name: p.product_name,
          brands: p.brands,
          countries: p.countries,
          image_front_small_url: p.image_front_small_url,
          image_small_url: p.image_small_url,
          image_url: p.image_url,
          tem_nutriments: Boolean(p.nutriments),
        });
      });
    }
  } catch (erro) {
    console.log('A parte 1 falhou:', descricaoDoErro(erro));
    return;
  }

  console.log('\n=== PARTE 2: qual filtro de pais funciona? ===');
  const filtros = [
    'countries:"en:brazil"',
    'countries_hierarchy:"en:brazil"',
    'countries_tags_en:"brazil"',
  ];

  for (const filtro of filtros) {
    try {
      const dados = await buscar(`molho de tomate ${filtro}`);
      console.log('FUNCIONA ->', filtro, '| total:', dados.count);
    } catch (erro) {
      console.log('nao funciona ->', filtro, '|', descricaoDoErro(erro));
    }
  }
})();