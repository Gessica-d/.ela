// Lista FIXA de filtros do ELA. O "codigo" e o que fica gravado no banco.
// tipo: 'alergia' (nunca pode conter) ou 'restricao' (escolha da pessoa)
// regra: como a classificacao (semana de 07/01) vai verificar o produto:
//   alergenos -> tags do campo allergens_tags da Open Food Facts
//   analise   -> tags do campo ingredients_analysis_tags
// ATENCAO: confirme as tags na semana da classificacao, testando produtos reais.
const FILTROS = [
  { codigo: 'amendoim', nome: 'Amendoim', tipo: 'alergia', regra: { alergenos: ['en:peanuts'] } },
  { codigo: 'leite', nome: 'Leite', tipo: 'alergia', regra: { alergenos: ['en:milk'] } },
  { codigo: 'ovo', nome: 'Ovo', tipo: 'alergia', regra: { alergenos: ['en:eggs'] } },
  { codigo: 'soja', nome: 'Soja', tipo: 'alergia', regra: { alergenos: ['en:soybeans'] } },
  { codigo: 'castanhas', nome: 'Castanhas e nozes', tipo: 'alergia', regra: { alergenos: ['en:nuts'] } },
  {
    codigo: 'frutos_do_mar',
    nome: 'Frutos do mar',
    tipo: 'alergia',
    regra: { alergenos: ['en:crustaceans', 'en:molluscs', 'en:fish'] },
  },
  { codigo: 'sem_lactose', nome: 'Sem lactose', tipo: 'restricao', regra: { alergenos: ['en:milk'] } },
  { codigo: 'sem_gluten', nome: 'Sem glúten', tipo: 'restricao', regra: { alergenos: ['en:gluten'] } },
  {
    codigo: 'vegetariano',
    nome: 'Vegetariano',
    tipo: 'restricao',
    regra: { analise: { aprova: 'en:vegetarian', reprova: 'en:non-vegetarian' } },
  },
  {
    codigo: 'vegano',
    nome: 'Vegano',
    tipo: 'restricao',
    regra: { analise: { aprova: 'en:vegan', reprova: 'en:non-vegan' } },
  },
];

function buscarFiltro(codigo) {
  return FILTROS.find((filtro) => filtro.codigo === codigo) || null;
}

module.exports = { FILTROS, buscarFiltro };