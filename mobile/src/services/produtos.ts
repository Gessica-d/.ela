import { api } from './api';

export type ItemBusca = {
  codigoBarras: string;
  nome: string;
  marca: string | null;
  imagemUrl: string | null;
};

export type RespostaBusca = {
  total: number;
  pagina: number;
  itens: ItemBusca[];
};

export type Nutrientes = {
  calorias: number | null;
  proteinas: number | null;
  carboidratos: number | null;
  acucar: number | null;
  gorduras: number | null;
  gorduras_saturadas: number | null;
  fibras: number | null;
  sodio: number | null;
};

export type FichaProduto = {
  codigoBarras: string;
  nome: string;
  marca: string | null;
  ingredientes: string | null;
  imagemUrl: string | null;
  imagemGrandeUrl: string | null;
  nutrientes: Nutrientes;
  sodioEstimadoPeloSal: boolean;
  alergenos: string[];
  analiseIngredientes: string[];
};

export async function buscarProdutos(termo: string, pagina = 1) {
  const resposta = await api.get<RespostaBusca>('/produtos/busca', {
    params: { q: termo, pagina, tamanho: 20 },
  });
  return resposta.data;
}

export async function buscarDetalhe(codigo: string) {
  const resposta = await api.get<FichaProduto>(`/produtos/${encodeURIComponent(codigo)}`);
  return resposta.data;
}