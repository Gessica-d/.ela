// Lista FIXA de objetivos.
// "codigo" = EXATAMENTE o valor do ENUM da coluna objetivo (PerfilAlimentar),
//            letra por letra, inclusive maiusculas e a falta de acento.
// "nome"   = o texto que aparece na tela.
const OBJETIVOS = [
  { codigo: 'sem_objetivo', nome: 'Sem objetivo específico' },
  { codigo: 'Melhorar Alimentacao', nome: 'Melhorar a alimentação' },
  { codigo: 'Adaptacao a dieta', nome: 'Adaptação a uma dieta' },
  { codigo: 'reduzir_acucar', nome: 'Reduzir açúcar' },
  { codigo: 'controlar_calorias', nome: 'Controlar calorias' },
];

function buscarObjetivo(codigo) {
  return OBJETIVOS.find((objetivo) => objetivo.codigo === codigo) || null;
}

module.exports = { OBJETIVOS, buscarObjetivo };