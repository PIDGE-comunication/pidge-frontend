'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import estilos from './moldura.module.css';
import { ErroDaApi } from '@/lib/api';
import { paginaInicial, useSessao } from '@/lib/sessao';

/** Cabeçalho das páginas de quem entrou. Só leva a páginas que já existem. */
export function Moldura({ children }: { children: ReactNode }) {
  const { estado, sair } = useSessao();
  const [erro, setErro] = useState<string | null>(null);
  if (estado.fase !== 'dentro') return null;
  const { usuario } = estado.eu;

  async function aoSair(): Promise<void> {
    try {
      await sair();
    } catch (motivo) {
      setErro(motivo instanceof ErroDaApi ? motivo.message : 'Não foi possível sair.');
    }
  }

  return (
    <>
      <header className={estilos.topo}>
        <Link href={paginaInicial(usuario.papel)} className={estilos.marca}>
          Pidge
        </Link>
        <Link href="/comunicados" className={estilos.navegacao}>
          Comunicados
        </Link>
        <span className={estilos.nome}>{usuario.nome}</span>
        <button type="button" className={estilos.sair} onClick={() => void aoSair()}>
          Sair
        </button>
      </header>
      {erro !== null && (
        <p role="alert" className={estilos.erro}>
          {erro} Você continua conectado.
        </p>
      )}
      <main className={estilos.conteudo}>{children}</main>
    </>
  );
}
