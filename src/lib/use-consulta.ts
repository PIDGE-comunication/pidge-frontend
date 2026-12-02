'use client';

import { useCallback, useEffect, useState } from 'react';

import { api, ErroDaApi } from './api';
import { useSessao } from './sessao';

export function mensagemDe(motivo: unknown): string {
  return motivo instanceof ErroDaApi ? motivo.message : 'Algo deu errado. Tente de novo.';
}

interface Resultado<T> {
  caminho: string;
  dados: T | null;
  erro: string | null;
}

/** GET que acompanha o caminho: resposta de um caminho antigo é descartada. */
export function useConsulta<T>(caminho: string): {
  dados: T | null;
  erro: string | null;
  recarregar: () => void;
  definir: (dados: T) => void;
} {
  const { esquecer } = useSessao();
  const [vez, setVez] = useState(0);
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);

  useEffect(() => {
    let ativo = true;
    api<T>(caminho).then(
      (dados) => {
        if (ativo) setResultado({ caminho, dados, erro: null });
      },
      (motivo: unknown) => {
        if (!ativo) return;
        if (motivo instanceof ErroDaApi && motivo.status === 401) esquecer();
        else setResultado({ caminho, dados: null, erro: mensagemDe(motivo) });
      },
    );
    return () => {
      ativo = false;
    };
  }, [caminho, vez, esquecer]);

  const definir = useCallback(
    (dados: T) => setResultado({ caminho, dados, erro: null }),
    [caminho],
  );
  const recarregar = useCallback(() => {
    setResultado((r) => (r?.erro === null ? r : null));
    setVez((n) => n + 1);
  }, []);

  const atual = resultado?.caminho === caminho ? resultado : null;
  return { dados: atual?.dados ?? null, erro: atual?.erro ?? null, recarregar, definir };
}
