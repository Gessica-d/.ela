import axios from 'axios';
import { API_URL } from '../config';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Coloca (ou tira) o token de todos os pedidos seguintes
export function definirTokenNaApi(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Transforma qualquer erro em uma mensagem para mostrar na tela
export function mensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError<{ mensagem?: string }>(erro)) {
    const mensagem = erro.response?.data?.mensagem;
    if (mensagem) return mensagem;
    if (erro.code === 'ECONNABORTED') {
      return 'O servidor demorou para responder. Tente novamente.';
    }
    return 'Não foi possível conectar ao servidor. Confira a rede e o endereço da API.';
  }
  return 'Ocorreu um erro inesperado.';
}