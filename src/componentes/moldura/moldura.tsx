'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import estilos from './moldura.module.css';
import { api, ErroDaApi } from '@/lib/api';
import { useNaoLidas } from '@/lib/notificacoes';
import { paginaInicial, useSessao } from '@/lib/sessao';

/** Cabeçalho das páginas de quem entrou: cada papel vê o que pode abrir (§7). */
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
          {usuario.papel !== 'ALUNO' && (
            <LinkComContagem
              href="/conflitos"
              texto="Conflitos"
              contagem="/conflitos/contagem"
              singular="pendente"
              plural="pendentes"
            />
          )}
          {estado.eu.permissoes.aprovarAutorizacao && (
            <LinkComContagem
              href="/autorizacoes"
              texto="Autorizações"
              contagem="/autorizacoes/contagem"
              singular="pedido na fila"
              plural="pedidos na fila"
            />
          )}
          {estado.eu.permissoes.gerenciarContas && (
            <Link href="/usuarios" className={estilos.navegacao}>
              Usuários
            </Link>
          )}
          {estado.eu.permissoes.gerenciarCursos && (
            <Link href="/cursos" className={estilos.navegacao}>
              Cursos
            </Link>
          )}
          {estado.eu.permissoes.verAuditoria && (
            <Link href="/auditoria" className={estilos.navegacao}>
              Auditoria
            </Link>
          )}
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

/**
 * Link com quantas pendências esperam: a fila do Super Admin e os conflitos.
 * Conta de novo a cada navegação: depois de agir, o número já cai.
 */
function LinkComContagem({
  href,
  texto,
  contagem,
  singular,
  plural,
}: {
  href: string;
  texto: string;
  /** Rota que responde `{ pendentes: n }`. */
  contagem: string;
  singular: string;
  plural: string;
}) {
  const caminho = usePathname();
  const [pendentes, setPendentes] = useState<number | null>(null);

  useEffect(() => {
    let ativo = true;
    api<{ pendentes: number }>(contagem).then(
      (resposta) => ativo && setPendentes(resposta.pendentes),
      () => ativo && setPendentes(null),
    );
    return () => {
      ativo = false;
    };
  }, [caminho, contagem]);

  return (
    <Link href={href} className={estilos.navegacao}>
      {texto}
      {pendentes !== null && pendentes > 0 && (
        <span className={estilos.contagem}>
          {pendentes}
          <span className="sr-only"> {pendentes === 1 ? singular : plural}</span>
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
