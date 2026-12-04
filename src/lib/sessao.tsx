'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { api, definirToken, ErroDaApi, renovarSessao } from './api';
import type { Papel, RespostaDeEu, RespostaDeLogin } from './tipos';

type Estado =
  | { fase: 'carregando' }
  | { fase: 'fora' }
  | { fase: 'erro'; mensagem: string }
  | { fase: 'dentro'; eu: RespostaDeEu };

interface Sessao {
  estado: Estado;
  entrar: (identificador: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  /** A sessão acabou do lado da API: troca de senha ou token vencido. */
  esquecer: () => void;
  tentarDeNovo: () => void;
}

const Contexto = createContext<Sessao | null>(null);

async function carregar(): Promise<Estado> {
  try {
    if (!(await renovarSessao())) return { fase: 'fora' };
    return { fase: 'dentro', eu: await api<RespostaDeEu>('/auth/eu') };
  } catch (erro) {
    if (erro instanceof ErroDaApi && erro.status === 401) return { fase: 'fora' };
    return {
      fase: 'erro',
      mensagem: erro instanceof ErroDaApi ? erro.message : 'Algo deu errado.',
    };
  }
}

export function ProvedorDeSessao({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    void carregar().then((novo) => {
      if (ativo) setEstado(novo);
    });
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const esquecer = useCallback(() => {
    definirToken(null);
    setEstado({ fase: 'fora' });
  }, []);

  const entrar = useCallback(async (identificador: string, senha: string) => {
    const login = await api<RespostaDeLogin>('/auth/login', {
      metodo: 'POST',
      corpo: { identificador, senha },
      publica: true,
    });
    definirToken(login.accessToken);
    setEstado({ fase: 'dentro', eu: await api<RespostaDeEu>('/auth/eu') });
  }, []);

  const sair = useCallback(async () => {
    try {
      await api('/auth/logout', { metodo: 'POST' });
    } catch (erro) {
      // Sem confirmação da API o cookie continua valendo: não finja que saiu.
      if (!(erro instanceof ErroDaApi && erro.status === 401)) throw erro;
    }
    esquecer();
  }, [esquecer]);

  const tentarDeNovo = useCallback(() => {
    setEstado({ fase: 'carregando' });
    setTentativa((n) => n + 1);
  }, []);

  const valor = useMemo(
    () => ({ estado, entrar, sair, esquecer, tentarDeNovo }),
    [estado, entrar, sair, esquecer, tentarDeNovo],
  );
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useSessao(): Sessao {
  const sessao = useContext(Contexto);
  if (sessao === null) throw new Error('useSessao fora do ProvedorDeSessao.');
  return sessao;
}

export function paginaInicial(papel: Papel): string {
  return papel === 'ALUNO' ? '/inicio' : '/painel';
}

/** Para onde vai quem acabou de entrar: a troca de senha, se pendente, ou a página inicial. */
export function paginaDeEntrada(eu: RespostaDeEu): string {
  return eu.usuario.precisaTrocarSenha ? '/primeiro-acesso' : paginaInicial(eu.usuario.papel);
}
