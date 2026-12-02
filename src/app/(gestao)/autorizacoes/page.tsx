'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import estilos from './autorizacoes.module.css';
import { Espera } from '@/componentes/painel/painel';
import { formatarPeriodo } from '@/lib/formato';
import { NIVEIS, STATUS_DA_SOLICITACAO } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type { Pagina, Solicitacao } from '@/lib/tipos';
import { useConsulta } from '@/lib/use-consulta';

export default function Autorizacoes() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Fila />
    </Suspense>
  );
}

function Fila() {
  const { estado } = useSessao();
  const params = useSearchParams();
  const historico = params.get('ver') === 'historico';
  const numero = Number(params.get('page'));
  const page = Number.isSafeInteger(numero) && numero >= 1 ? numero : 1;
  // A fila é por ordem de chegada (§5.6); o histórico, do mais novo para o mais antigo.
  const caminho = historico
    ? `/autorizacoes?ordem=desc&page=${page}`
    : `/autorizacoes?status=PENDENTE&page=${page}`;
  const { dados, erro, recarregar } = useConsulta<Pagina<Solicitacao>>(caminho);

  if (estado.fase !== 'dentro') return null;
  if (!estado.eu.permissoes.aprovarAutorizacao) {
    return <p role="alert">Só o Super Admin revisa pedidos de autorização.</p>;
  }

  const base = historico ? '/autorizacoes?ver=historico' : '/autorizacoes';
  const pagina = (n: number) => (n === 1 ? base : `${base}${historico ? '&' : '?'}page=${n}`);

  return (
    <>
      <h1 className="text-4xl">Autorizações</h1>
      <p className={estilos.explicacao}>
        Comunicados do grêmio só são publicados depois de aprovados aqui. Aprovar não publica: o grêmio
        publica em seguida.
      </p>
      <nav className={estilos.abas} aria-label="Pedidos">
        <Link href="/autorizacoes" aria-current={historico ? undefined : 'page'}>
          Na fila
        </Link>
        <Link href="/autorizacoes?ver=historico" aria-current={historico ? 'page' : undefined}>
          Histórico
        </Link>
      </nav>
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={estilos.vazio}>
          {historico ? 'Nenhum pedido até agora.' : 'Nenhum pedido esperando revisão.'}
        </p>
      ) : (
        <>
          <ul>
            {dados.dados.map((pedido) => (
              <li key={pedido.id} className={estilos.pedido}>
                <span className={estilos.linhaFina} data-nivel={pedido.comunicado.nivel}>
                  {NIVEIS[pedido.comunicado.nivel]}
                  {historico && ` · ${STATUS_DA_SOLICITACAO[pedido.status]}`}
                </span>
                <Link href={`/autorizacoes/${pedido.id}`} className={estilos.titulo}>
                  {pedido.comunicado.titulo}
                </Link>
                <span className={estilos.detalhe}>
                  Pedido por {pedido.solicitante.nome}, {formatarPeriodo(pedido.solicitadoEm, null)}
                  {pedido.revisor !== null && ` · revisado por ${pedido.revisor.nome}`}
                </span>
                <span className={estilos.detalhe}>
                  Evento: {formatarPeriodo(pedido.comunicado.inicioEvento, pedido.comunicado.fimEvento)}
                </span>
              </li>
            ))}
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
