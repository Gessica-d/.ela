// Lista FIXA de nutrientes com limite. Os codigos sao os mesmos do ENUM do banco
// e dos nomes da ficha do produto (fichaProduto.service.js).
// tipoLimite: 'maximo' (nao pode passar) ou 'minimo' (precisa ter pelo menos)
// Valores por 100 g ou 100 ml.
const NUTRIENTES = [
  { codigo: 'acucar', nome: 'Açúcar', unidade: 'g', tipoLimite: 'maximo' },
  { codigo: 'sodio', nome: 'Sódio', unidade: 'mg', tipoLimite: 'maximo' },
  { codigo: 'gorduras_saturadas', nome: 'Gorduras saturadas', unidade: 'g', tipoLimite: 'maximo' },
  { codigo: 'calorias', nome: 'Calorias', unidade: 'kcal', tipoLimite: 'maximo' },
  { codigo: 'fibras', nome: 'Fibras', unidade: 'g', tipoLimite: 'minimo' },
  { codigo: 'proteinas', nome: 'Proteínas', unidade: 'g', tipoLimite: 'minimo' },
];

function buscarNutriente(codigo) {
  return NUTRIENTES.find((nutriente) => nutriente.codigo === codigo) || null;
}

module.exports = { NUTRIENTES, buscarNutriente };