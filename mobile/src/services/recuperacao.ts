import { api } from './api';

// Pede um codigo de 6 digitos. A resposta e a mesma exista ou nao o e-mail.
export async function pedirCodigo(email: string) {
  const resposta = await api.post<{ mensagem: string }>('/auth/esqueci-senha', { email });
  return resposta.data.mensagem;
}

// Troca a senha usando o codigo recebido
export async function redefinirSenha(email: string, codigo: string, novaSenha: string) {
  const resposta = await api.post<{ mensagem: string }>('/auth/redefinir-senha', {
    email,
    codigo,
    novaSenha,
  });
  return resposta.data.mensagem;
}