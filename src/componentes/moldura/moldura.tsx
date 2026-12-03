'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import estilos from './moldura.module.css';
import { api, ErroDaApi } from '@/lib/api';
import { useNaoLidas } from '@/lib/notificacoes';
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
        <nav className={estilos.menu} aria-label="Principal">
          <Link href="/comunicados" className={estilos.navegacao}>
            Comunicados
          </Link>
          {usuario.papel === 'ALUNO' && (
            <Link href="/agenda" className={estilos.navegacao}>
              Agenda
            </Link>
          )}
          {estado.eu.permissoes.aprovarAutorizacao && <LinkDaFila />}
          <LinkDasNotificacoes />
        </nav>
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

/** Atalho para a fila do Super Admin, com quantos pedidos esperam. */
function LinkDaFila() {
  const caminho = usePathname();
  const [pendentes, setPendentes] = useState<number | null>(null);

  // A cada navegação: depois de decidir um pedido, o número já cai.
  useEffect(() => {
    let ativo = true;
    api<{ pendentes: number }>('/autorizacoes/contagem').then(
      (contagem) => ativo && setPendentes(contagem.pendentes),
      () => ativo && setPendentes(null),
    );
    return () => {
      ativo = false;
    };
  }, [caminho]);

  return (
    <Link href="/autorizacoes" className={estilos.navegacao}>
      Autorizações
      {pendentes !== null && pendentes > 0 && (
        <span className={estilos.contagem}>
          {pendentes}
          <span className="sr-only"> {pendentes === 1 ? 'pedido' : 'pedidos'} na fila</span>
        </span>
      )}
    </Link>
  );
}

function LinkDasNotificacoes() {
  const naoLidas = useNaoLidas();
  return (
    <Link href="/notificacoes" className={estilos.navegacao}>
      Notificações
      {naoLidas !== null && naoLidas > 0 && (
        <span className={estilos.contagem}>
          {naoLidas > 99 ? '99+' : naoLidas}
          <span className="sr-only"> não {naoLidas === 1 ? 'lida' : 'lidas'}</span>
        </span>
      )}
    </Link>
  );
}
