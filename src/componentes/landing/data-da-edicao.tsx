'use client';

import { useSyncExternalStore } from 'react';

/** A data não muda durante a visita: não há nada a assinar. */
const assinar = () => () => {};

function hoje(): string {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date());
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** No servidor não há data: só o cliente a resolve, e a hidratação não diverge. */
const noServidor = () => null;

export function DataDaEdicao() {
  const data = useSyncExternalStore(assinar, hoje, noServidor);
  return <span className="kicker">{data ?? 'Edição corrente'}</span>;
}
