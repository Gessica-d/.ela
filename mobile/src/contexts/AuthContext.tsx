import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';
import { api } from '../services/api';

export type Usuario = { nome: string; email: string };

type AuthContextType = {
  usuario: Usuario | null;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (email: string, nome: string, senha: string) => Promise<void>;
  entrarModoDev: () => void;
  sair: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function mensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) return 'Não foi possível conectar ao servidor.';
    if (erro.response.status === 404) return 'Esta função ainda não existe no servidor.';
    return erro.response.data?.mensagem ?? 'Não foi possível concluir a operação.';
  }
  return (erro as Error).message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  async function entrar(email: string, senha: string) {
    if (!email.trim() || !senha) throw new Error('Preencha e-mail e senha.');
    try {
      const { data } = await api.post('/auth/login', { email: email.trim(), senha });
      setUsuario(data.usuario);
    } catch (erro) {
      throw new Error(mensagemDeErro(erro));
    }
  }

  async function cadastrar(email: string, nome: string, senha: string) {
    if (!email.trim() || !nome.trim() || !senha) throw new Error('Preencha todos os campos.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new Error('E-mail inválido.');
    if (senha.length < 6) throw new Error('A senha deve conter ao menos 6 caracteres.');
    try {
      const { data } = await api.post('/auth/cadastro', {
        email: email.trim(),
        nome: nome.trim(),
        senha,
      });
      setUsuario(data.usuario);
    } catch (erro) {
      throw new Error(mensagemDeErro(erro));
    }
  }

  // Apenas para desenvolvimento. Remover na Semana 1, quando o login real existir.
  function entrarModoDev() {
    if (__DEV__) setUsuario({ nome: 'Desenvolvimento', email: 'dev@local' });
  }

  function sair() {
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, cadastrar, entrarModoDev, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}