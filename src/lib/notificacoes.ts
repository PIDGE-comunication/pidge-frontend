'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { api } from './api';

/**
 * Para onde a notificação pode levar hoje. A API aponta também para telas que
 * o front ainda não tem (agenda, conflitos, participantes): sem página, a
 * notificação aparece sem link, em vez de levar a um 404.
 */
const ROTAS_PRONTAS = [
  /^\/comunicados\/[0-9a-f-]{36}$/,
  /^\/autorizacoes\/[0-9a-f-]{36}$/,
  /^\/comunicados\/[0-9a-f-]{36}\/participantes$/,
  /^\/agenda$/,
  /^\/conflitos\?conflito=[0-9a-f-]{36}$/,
];

export function linkDisponivel(link: string | null): string | null {
  return link !== null && ROTAS_PRONTAS.some((rota) => rota.test(link)) ? link : null;
}

const EVENTO = 'pidge:notificacoes';

/** Quem marca como lida avisa o contador do menu, que não muda de página. */
export function avisarQueMudou(): void {
  dispatchEvent(new Event(EVENTO));
}

/** A §10, item 4, pede a contagem a cada 60s. */
const INTERVALO = 60_000;

export function useNaoLidas(): number | null {
  const caminho = usePathname();
  const [naoLidas, setNaoLidas] = useState<number | null>(null);

  useEffect(() => {
    let ativo = true;
    const contar = () => {
      // Aba escondida não precisa saber; ao voltar, conta de novo.
      if (document.hidden) return;
      api<{ naoLidas: number }>('/notificacoes/contagem').then(
        (contagem) => ativo && setNaoLidas(contagem.naoLidas),
        () => {
          // Fica o último número: o contador não é motivo para erro na tela.
        },
      );
    };
    contar();
    const relogio = setInterval(contar, INTERVALO);
    addEventListener(EVENTO, contar);
    document.addEventListener('visibilitychange', contar);
    return () => {
      ativo = false;
      clearInterval(relogio);
      removeEventListener(EVENTO, contar);
      document.removeEventListener('visibilitychange', contar);
    };
  }, [caminho]);

  return naoLidas;
}
