import axios from 'axios';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api, definirTokenNaApi } from '../services/api';
import { apagarToken, lerToken, salvarToken } from '../services/sessao';

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  papel: 'admin' | 'usuario';
};

type RespostaAuth = { usuario: Usuario; token: string };

type AuthContextoTipo = {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
};

const AuthContexto = createContext<AuthContextoTipo | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Ao abrir o app: se existe token guardado, confere com o servidor
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const token = await lerToken();
        if (!token) return;

        definirTokenNaApi(token);
        const resposta = await api.get<{ usuario: Usuario }>('/auth/eu');
        setUsuario(resposta.data.usuario);
      } catch (erro) {
        definirTokenNaApi(null);
        // Token vencido ou conta bloqueada: apaga. Servidor fora do ar: mantém o token guardado
        if (axios.isAxiosError(erro) && erro.response?.status === 401) {
          await apagarToken();
        }
      } finally {
        setCarregando(false);
      }
    }
    restaurarSessao();
  }, []);

  async function iniciarSessao(dados: RespostaAuth) {
    await salvarToken(dados.token);
    definirTokenNaApi(dados.token);
    setUsuario(dados.usuario);
  }

  async function entrar(email: string, senha: string) {
    const resposta = await api.post<RespostaAuth>('/auth/login', { email, senha });
    await iniciarSessao(resposta.data);
  }

  async function cadastrar(nome: string, email: string, senha: string) {
    const resposta = await api.post<RespostaAuth>('/auth/cadastro', { nome, email, senha });
    await iniciarSessao(resposta.data);
  }

  async function sair() {
    await apagarToken();
    definirTokenNaApi(null);
    setUsuario(null);
  }

  return (
    <AuthContexto.Provider value={{ usuario, carregando, entrar, cadastrar, sair }}>
      {children}
    </AuthContexto.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContexto);
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro do AuthProvider');
  }
  return contexto;
}