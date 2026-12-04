'use client';

import Link from 'next/link';

import { paginaDeEntrada, useSessao } from '@/lib/sessao';

/** "Entrar" para quem chega de fora; quem já entrou vai direto ao app. */
export function BotaoDeAcesso({ variante }: { variante: 'tinta' | 'contorno' }) {
  const { estado } = useSessao();
  const dentro = estado.fase === 'dentro';
  return (
    <Link
      href={dentro ? paginaDeEntrada(estado.eu) : '/login'}
      className={variante === 'tinta' ? 'btn-ink' : 'btn-outline'}
    >
      {dentro ? 'Abrir o Pidge' : 'Entrar'}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
