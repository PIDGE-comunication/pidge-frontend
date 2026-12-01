'use client';

import { useEffect, useState } from 'react';

import { api, ErroDaApi } from './api';
import { useSessao } from './sessao';
import type { Dashboard } from './tipos';

export function useDashboard(): {
  dados: Dashboard | null;
  erro: string | null;
  recarregar: () => void;
} {
  const { esquecer } = useSessao();
  const [dados, setDados] = useState<Dashboard | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [vez, setVez] = useState(0);

  useEffect(() => {
    let ativo = true;
    api<Dashboard>('/dashboard').then(
      (novo) => {
        if (ativo) setDados(novo);
      },
      (motivo: unknown) => {
        if (!ativo) return;
        if (motivo instanceof ErroDaApi && motivo.status === 401) esquecer();
        else setErro(motivo instanceof ErroDaApi ? motivo.message : 'Algo deu errado.');
      },
    );
    return () => {
      ativo = false;
    };
  }, [vez, esquecer]);

  return {
    dados,
    erro,
    recarregar: () => {
      setErro(null);
      setVez((n) => n + 1);
    },
  };
}
