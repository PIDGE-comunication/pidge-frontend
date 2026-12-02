'use client';

import { useCallback, useRef, useState } from 'react';

import { ErroDaApi } from './api';
import { useSessao } from './sessao';
import { mensagemDe } from './use-consulta';

/** Uma escrita por vez: clique duplo não publica nem duplica duas vezes. */
export function useAcao(): {
  ocupado: boolean;
  erro: string | null;
  executar: (acao: () => Promise<void>) => Promise<boolean>;
  limparErro: () => void;
} {
  const { esquecer } = useSessao();
  const emCurso = useRef(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const executar = useCallback(
    async (acao: () => Promise<void>): Promise<boolean> => {
      if (emCurso.current) return false;
      emCurso.current = true;
      setOcupado(true);
      setErro(null);
      try {
        await acao();
        return true;
      } catch (motivo) {
        if (motivo instanceof ErroDaApi && motivo.status === 401) esquecer();
        else setErro(mensagemDe(motivo));
        return false;
      } finally {
        emCurso.current = false;
        setOcupado(false);
      }
    },
    [esquecer],
  );

  return { ocupado, erro, executar, limparErro: useCallback(() => setErro(null), []) };
}
