//ficha normalizada
const SEM_NOME = 'Produto sem nome';

// Converte para numero. Se nao foi informado, devolve null (nunca zero)
function numero(valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  const n = Number(valor);
  return Number.isNaN(n) ? null : n;
}

function arredondar(valor, casas = 2) {
  return valor === null ? null : Number(valor.toFixed(casas));
}

// Devolve o primeiro texto nao vazio entre as opcoes
function primeiroTexto(...opcoes) {
  for (const opcao of opcoes) {
    if (typeof opcao === 'string' && opcao.trim() !== '') return opcao.trim();
  }
  return null;
}

// Marca pode vir como lista com prefixo (['xx:Cica']) ou como texto ("Ferrero, Nutella")
function limparMarca(brands) {
  if (!brands) return null;
  const lista = Array.isArray(brands) ? brands : String(brands).split(',');
  const limpa = lista
    .map((marca) => String(marca).replace(/^[a-z]{2,3}:/i, '').trim())
    .filter(Boolean);
  return limpa.length > 0 ? limpa.join(', ') : null;
}

// Um item da lista de resultados da busca
function normalizarItemBusca(hit) {
  return {
    codigoBarras: String(hit.code),
    nome: primeiroTexto(hit.product_name, hit.product_name_pt, hit.product_name_en) || SEM_NOME,
    marca: limparMarca(hit.brands),
    imagemUrl: primeiroTexto(hit.image_front_small_url, hit.image_small_url),
  };
}

// A ficha completa de um produto (resposta da consulta por codigo de barras)
function normalizarDetalhe(produto, codigoBarras) {
  const n = produto.nutriments || {};

  // O sodio vem em gramas. Se faltar, estimamos pelo sal (sal = sodio x 2,5)
  const sodioG = numero(n.sodium_100g);
  const salG = numero(n.salt_100g);
  let sodioMg = null;
  let sodioEstimado = false;
  if (sodioG !== null) {
    sodioMg = sodioG * 1000;
  } else if (salG !== null) {
    sodioMg = (salG / 2.5) * 1000;
    sodioEstimado = true;
  }

  return {
    codigoBarras: String(produto.code || codigoBarras || ''),
    nome:
      primeiroTexto(produto.product_name_pt, produto.product_name, produto.product_name_en, produto.generic_name) ||
      SEM_NOME,
    marca: limparMarca(produto.brands),
    ingredientes: primeiroTexto(produto.ingredients_text_pt, produto.ingredients_text, produto.ingredients_text_en),
    imagemUrl: primeiroTexto(produto.image_front_small_url, produto.image_small_url),
    imagemGrandeUrl: primeiroTexto(produto.image_front_url, produto.image_url),
    // Valores por 100 g (ou 100 ml). null = nao informado
    nutrientes: {
      calorias: arredondar(numero(n['energy-kcal_100g'])),
      proteinas: arredondar(numero(n.proteins_100g)),
      carboidratos: arredondar(numero(n.carbohydrates_100g)),
      acucar: arredondar(numero(n.sugars_100g)),
      gorduras: arredondar(numero(n.fat_100g)),
      gorduras_saturadas: arredondar(numero(n['saturated-fat_100g'])),
      fibras: arredondar(numero(n.fiber_100g)),
      sodio: arredondar(sodioMg, 1),
    },
    sodioEstimadoPeloSal: sodioEstimado,
    alergenos: Array.isArray(produto.allergens_tags) ? produto.allergens_tags : [],
    analiseIngredientes: Array.isArray(produto.ingredients_analysis_tags)
      ? produto.ingredients_analysis_tags
      : [],
  };
}

module.exports = { normalizarItemBusca, normalizarDetalhe };