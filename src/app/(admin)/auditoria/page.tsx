'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, type FormEvent } from 'react';

import estilos from './auditoria.module.css';
import { lista, Paginacao, Selecao } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { inicioDoDia, somarDias } from '@/lib/agenda';
import { comFiltros, doFormulario, lerFiltros, type Filtros } from '@/lib/filtros';
import { formatarMomento } from '@/lib/formato';
import { ACOES_DE_AUDITORIA, ENTIDADES_DE_AUDITORIA, PAPEIS } from '@/lib/rotulos';
import type { LogDeAuditoria, Pagina, UsuarioDetalhado } from '@/lib/tipos';
import { useConsulta } from '@/lib/use-consulta';

export default function Auditoria() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Registro />
    </Suspense>
  );
}

const ESQUEMA = {
  acao: ACOES_DE_AUDITORIA,
  entidade: ENTIDADES_DE_AUDITORIA,
  atorId: 'id',
  de: 'dia',
  ate: 'dia',
} as const;

type FiltrosDaAuditoria = Filtros<typeof ESQUEMA>;

/** Os dias da tela viram instantes: `ate` inclui o dia inteiro. */
function caminhoDaApi(filtros: FiltrosDaAuditoria): string {
  return comFiltros('/auditoria', {
    acao: filtros.acao,
    entidade: filtros.entidade,
    atorId: filtros.atorId,
    de: filtros.de === '' ? '' : inicioDoDia(filtros.de),
    ate: filtros.ate === '' ? '' : inicioDoDia(somarDias(filtros.ate, 1)),
    page: filtros.page,
  });
}

function Registro() {
  const filtros = lerFiltros(useSearchParams(), ESQUEMA);
  const { dados, erro, recarregar } = useConsulta<Pagina<LogDeAuditoria>>(caminhoDaApi(filtros));

  return (
    <>
      <h1 className="text-4xl">Auditoria</h1>
      <p className={lista.explicacao}>
        As escritas que mexem com contas, publicações, agendas e autorizações, do mais recente para o
        mais antigo. Senhas e justificativas de dispensa nunca entram aqui.
      </p>
      <FormularioDeFiltros key={comFiltros('/auditoria', filtros)} filtros={filtros} />
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Nenhum registro com esses filtros.</p>
      ) : (
        <>
          <p role="status" className={lista.total}>
            {dados.meta.total === 1 ? '1 registro' : `${dados.meta.total} registros`}
          </p>
          <ul>
            {dados.dados.map((log) => (
              <Linha key={log.id} log={log} filtros={filtros} />
            ))}
          </ul>
          <Paginacao
            page={filtros.page}
            totalPaginas={dados.meta.totalPaginas}
            href={(page) => comFiltros('/auditoria', { ...filtros, page })}
          />
        </>
      )}
    </>
  );
}

function linkDaEntidade(log: LogDeAuditoria): string | null {
  switch (log.entidade) {
    case 'Usuario':
      return `/usuarios/${log.entidadeId}`;
    case 'Comunicado':
      return `/comunicados/${log.entidadeId}`;
    case 'Conflito':
      return `/conflitos?conflito=${log.entidadeId}`;
    case 'SolicitacaoAutorizacao':
      return `/autorizacoes/${log.entidadeId}`;
    default:
      return null;
  }
}

function Linha({ log, filtros }: { log: LogDeAuditoria; filtros: FiltrosDaAuditoria }) {
  const acao = (ACOES_DE_AUDITORIA as Record<string, string>)[log.acao] ?? log.acao;
  const entidade = (ENTIDADES_DE_AUDITORIA as Record<string, string>)[log.entidade] ?? log.entidade;
  const link = linkDaEntidade(log);
  const temDetalhe = log.payloadAntes !== null || log.payloadDepois !== null;

  return (
    <li className={lista.item}>
      <span className={lista.linhaFina} data-destaque={log.acao === 'LOGIN_FALHOU' || undefined}>
        {formatarMomento(log.criadoEm)}
        {log.ip !== null && ` · IP ${log.ip}`}
      </span>
      <span className={lista.titulo}>{acao}</span>
      <span>
        {log.ator === null ? (
          'Sem autor (o sistema ou uma tentativa de login)'
        ) : (
          <>
            Por{' '}
            <Link
              href={comFiltros('/auditoria', { ...filtros, atorId: log.ator.id, page: 1 })}
              className={lista.link}
            >
              {log.ator.nome}
            </Link>{' '}
            ({PAPEIS[log.ator.papel]})
          </>
        )}
        {' · '}
        {link === null ? (
          entidade
        ) : (
          <Link href={link} className={lista.link}>
            {entidade}
          </Link>
        )}
      </span>
      {temDetalhe && (
        <details className={estilos.detalhes}>
          <summary>Antes e depois</summary>
          <div className={estilos.comparacao}>
            <Payload titulo="Antes" valor={log.payloadAntes} />
            <Payload titulo="Depois" valor={log.payloadDepois} />
          </div>
        </details>
      )}
    </li>
  );
}

function Payload({ titulo, valor }: { titulo: string; valor: Record<string, unknown> | null }) {
  return (
    <div>
      <h3>{titulo}</h3>
      {valor === null || Object.keys(valor).length === 0 ? (
        <p className={lista.detalhe}>—</p>
      ) : (
        <dl>
          {Object.entries(valor).map(([chave, dado]) => (
            <div key={chave}>
              <dt>{chave}</dt>
              <dd>{typeof dado === 'string' ? dado : JSON.stringify(dado)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function FormularioDeFiltros({ filtros }: { filtros: FiltrosDaAuditoria }) {
  const router = useRouter();

  function aoFiltrar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    router.push(comFiltros('/auditoria', doFormulario(evento.currentTarget, ESQUEMA)));
  }

  return (
    <form className={lista.filtros} role="search" onSubmit={aoFiltrar}>
      <Selecao nome="acao" rotulo="Ação" valor={filtros.acao} opcoes={ACOES_DE_AUDITORIA} todos="Todas" />
      <Selecao
        nome="entidade"
        rotulo="Sobre"
        valor={filtros.entidade}
        opcoes={ENTIDADES_DE_AUDITORIA}
        todos="Tudo"
      />
      <label>
        De
        <input name="de" type="date" defaultValue={filtros.de} />
      </label>
      <label>
        Até
        <input name="ate" type="date" defaultValue={filtros.ate} />
      </label>
      {filtros.atorId !== '' && (
        <label className={lista.caixa}>
          <input name="atorId" type="checkbox" value={filtros.atorId} defaultChecked />
          Só de <NomeDoAtor id={filtros.atorId} />
        </label>
      )}
      <button type="submit">Filtrar</button>
      <Link href="/auditoria">Limpar</Link>
    </form>
  );
}

function NomeDoAtor({ id }: { id: string }) {
  const { dados } = useConsulta<UsuarioDetalhado>(`/usuarios/${id}`);
  return <>{dados?.nome ?? 'uma pessoa'}</>;
}
