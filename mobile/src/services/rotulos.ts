const ALERGENOS: Record<string, string> = {
  'en:milk': 'Leite',
  'en:eggs': 'Ovos',
  'en:peanuts': 'Amendoim',
  'en:nuts': 'Castanhas e nozes',
  'en:soybeans': 'Soja',
  'en:gluten': 'Glúten',
  'en:fish': 'Peixes',
  'en:crustaceans': 'Crustáceos',
  'en:molluscs': 'Moluscos',
  'en:sesame-seeds': 'Gergelim',
  'en:celery': 'Aipo',
  'en:mustard': 'Mostarda',
  'en:lupin': 'Tremoço',
  'en:sulphur-dioxide-and-sulphites': 'Sulfitos',
};

const ANALISE: Record<string, string> = {
  'en:vegan': 'Vegano',
  'en:non-vegan': 'Não vegano',
  'en:maybe-vegan': 'Talvez vegano (não confirmado)',
  'en:vegan-status-unknown': 'Vegano: não foi possível determinar',
  'en:vegetarian': 'Vegetariano',
  'en:non-vegetarian': 'Não vegetariano',
  'en:maybe-vegetarian': 'Talvez vegetariano (não confirmado)',
  'en:vegetarian-status-unknown': 'Vegetariano: não foi possível determinar',
};

export function nomeDoAlergeno(tag: string): string {
  if (ALERGENOS[tag]) return ALERGENOS[tag];
  const limpo = tag.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ');
  return limpo.charAt(0).toUpperCase() + limpo.slice(1);
}

// Devolve null para tags que nao interessam (por exemplo, "en:palm-oil")
export function rotuloDaAnalise(tag: string): string | null {
  return ANALISE[tag] ?? null;
}