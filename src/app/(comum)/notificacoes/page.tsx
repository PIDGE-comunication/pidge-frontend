'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import estilos from './notificacoes.module.css';
import { Espera } from '@/componentes/painel/painel';
import { api } from '@/lib/api';
import type { components } from '@/lib/contrato';
import { formatarPeriodo } from '@/lib/formato';
import { avisarQueMudou, linkDisponivel } from '@/lib/notificacoes';
import type { Pagina } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

type Notificacao = components['schemas']['NotificacaoDaResposta'];

export default function Notificacoes() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Lista />
    </Suspense>
  );
}

function Lista() {
  const params = useSearchParams();
  const soNaoLidas = params.get('ver') === 'nao-lidas';
  const numero = Number(params.get('page'));
  const page = Number.isSafeInteger(numero) && numero >= 1 ? numero : 1;
  const { dados, erro, recarregar, definir } = useConsulta<Pagina<Notificacao>>(
    `/notificacoes?page=${page}${soNaoLidas ? '&apenasNaoLidas=true' : ''}`,
  );
  const { ocupado, erro: erroDaAcao, executar } = useAcao();

  const base = soNaoLidas ? '/notificacoes?ver=nao-lidas' : '/notificacoes';
  const pagina = (n: number) => (n === 1 ? base : `${base}${soNaoLidas ? '&' : '?'}page=${n}`);

  /** Atualiza a lista na hora; em "não lidas", a lida sai da lista. `id` nulo: todas. */
  function marcadaNaTela(id: string | null): void {
    if (dados === null) return;
    if (soNaoLidas) {
      recarregar();
      return;
    }
    const agora = new Date().toISOString();
    definir({
      ...dados,
      dados: dados.dados.map((n) => ((id === null || n.id === id) && n.lidaEm === null ? { ...n, lidaEm: agora } : n)),
    });
  }

  function marcar(id: string): Promise<boolean> {
    return executar(async () => {
      await api(`/notificacoes/${id}/lida`, { metodo: 'PATCH' });
      marcadaNaTela(id);
      avisarQueMudou();
    });
  }

  const temNaoLida = dados?.dados.some((n) => n.lidaEm === null) ?? false;

  return (
    <>
      <div className={estilos.cabecalho}>
        <h1 className="text-4xl">Notificações</h1>
        {temNaoLida && (
          <button
            type="button"
            className={estilos.todas}
            disabled={ocupado}
            onClick={() =>
              void executar(async () => {
                await api('/notificacoes/marcar-todas-lidas', { metodo: 'POST' });
                marcadaNaTela(null);
                avisarQueMudou();
              })
            }
          >
            Marcar todas como lidas
          </button>
        )}
      </div>
      <nav className={estilos.abas} aria-label="Notificações">
        <Link href="/notificacoes" aria-current={soNaoLidas ? undefined : 'page'}>
          Todas
        </Link>
        <Link href="/notificacoes?ver=nao-lidas" aria-current={soNaoLidas ? 'page' : undefined}>
          Não lidas
        </Link>
      </nav>
      {erroDaAcao !== null && (
        <p role="alert" className={estilos.erro}>
          {erroDaAcao}
        </p>
      )}
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={estilos.vazio}>
          {soNaoLidas ? 'Nenhuma notificação por ler.' : 'Você ainda não recebeu notificações.'}
        </p>
      ) : (
        <>
          <ul>
            {dados.dados.map((notificacao) => {
              const nova = notificacao.lidaEm === null;
              const link = linkDisponivel(notificacao.linkRelativo);
              return (
                <li key={notificacao.id} className={estilos.item} data-nova={nova}>
                  {link === null ? (
                    <strong className={estilos.titulo}>{notificacao.titulo}</strong>
                  ) : (
                    <Link
                      href={link}
                      className={estilos.titulo}
                      // Abrir é ler. A navegação não espera a resposta.
                      onClick={() => {
                        if (nova) void marcar(notificacao.id);
                      }}
                    >
                      {notificacao.titulo}
                    </Link>
                  )}
                  <p>{notificacao.mensagem}</p>
                  <p className={estilos.rodape}>
                    {nova && <span className={estilos.selo}>Nova</span>}
                    <span>{formatarPeriodo(notificacao.criadoEm, null)}</span>
                    {nova && (
                      <button type="button" disabled={ocupado} onClick={() => void marcar(notificacao.id)}>
                        Marcar como lida
                      </button>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
          {dados.meta.totalPaginas > 1 && (
            <nav className={estilos.paginacao} aria-label="Páginas">
              {page > 1 && <Link href={pagina(page - 1)}>Anterior</Link>}
              <span>
                Página {page} de {dados.meta.totalPaginas}
              </span>
              {page < dados.meta.totalPaginas && <Link href={pagina(page + 1)}>Próxima</Link>}
            </nav>
          )}
        </>
      )}
    </>
  );
}
