'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, type FormEvent } from 'react';

import { lista, Paginacao, Selecao } from '@/componentes/lista/lista';
import { Espera, Numeros } from '@/componentes/painel/painel';
import { salvar } from '@/lib/api';
import { comFiltros, doFormulario, lerFiltros, type Filtros } from '@/lib/filtros';
import { formatarMomento } from '@/lib/formato';
import { NIVEIS, SERIES, STATUS, STATUS_DO_PARTICIPANTE, TURNOS_MAIUSCULOS } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type {
  ComunicadoDetalhado,
  Curso,
  Metricas,
  Nivel,
  Pagina,
  Participante,
  StatusDoParticipante,
} from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function Participacao() {
  const { id } = useParams<{ id: string }>();
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Tela key={id} id={id} />
    </Suspense>
  );
}

const ESQUEMA = {
  busca: 'texto',
  status: STATUS_DO_PARTICIPANTE,
  lido: 'booleano',
  cursoId: 'id',
  serie: SERIES,
  turno: TURNOS_MAIUSCULOS,
  ordenarPor: { nome: 'Nome', turma: 'Turma', status: 'Situação', lidoEm: 'Leitura' },
  ordem: ['asc', 'desc'],
} as const;

type FiltrosDeParticipantes = Filtros<typeof ESQUEMA>;

/** Os status que o nível admite (§5.9.1): o informativo só tem leitura. */
const STATUS_POR_NIVEL: Record<Nivel, StatusDoParticipante[]> = {
  OBRIGATORIO: ['CONFIRMADO', 'DISPENSADO'],
  OPCIONAL: ['CONFIRMADO', 'NAO_MARCADO'],
  INFORMATIVO: [],
};

/** Só há relatório depois de publicado (§5.9.1). */
const COM_RELATORIO = ['PUBLICADO', 'ARQUIVADO'];

function Tela({ id }: { id: string }) {
  const { estado } = useSessao();
  const base = `/comunicados/${encodeURIComponent(id)}`;
  const { dados: comunicado, erro, recarregar } = useConsulta<ComunicadoDetalhado>(base);

  if (estado.fase !== 'dentro') return null;
  const { usuario, permissoes } = estado.eu;

  return (
    <>
      <Link href={base} className={lista.link}>
        Voltar ao comunicado
      </Link>
      {comunicado === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <>
          <p className={lista.linhaFina}>
            {NIVEIS[comunicado.nivel]} · {STATUS[comunicado.status]}
          </p>
          <h1 className="text-4xl">{comunicado.titulo}</h1>
          {!COM_RELATORIO.includes(comunicado.status) ? (
            <p className={lista.vazio}>
              Os números aparecem depois que o comunicado é publicado. Antes disso, o alcance do
              público aparece no formulário de edição.
            </p>
          ) : (
            <>
              <Resumo base={base} />
              {permissoes.verParticipantes === 'todos' ||
              (permissoes.verParticipantes === 'proprios' && comunicado.autor.id === usuario.id) ? (
                <Lista base={base} nivel={comunicado.nivel} />
              ) : (
                <p className={lista.explicacao}>
                  A lista nominal, com as justificativas de dispensa, é só do autor do comunicado e
                  do Super Admin.
                </p>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

function porcentagem(taxa: number): string {
  return `${Math.round(taxa * 100)}%`;
}

function Resumo({ base }: { base: string }) {
  const { dados: metricas, erro, recarregar } = useConsulta<Metricas>(`${base}/metricas`);
  if (metricas === null) return <Espera erro={erro} recarregar={recarregar} />;

  const { nivel } = metricas;
  const colunas: Array<[string, (m: Metricas['quebraPorTurma'][number] | Metricas) => number | string]> = [
    ['Alcance', (m) => m.alcance],
    ['Leram', (m) => `${m.lidos} (${porcentagem(m.taxaLeitura)})`],
  ];
  if (nivel === 'OBRIGATORIO') {
    colunas.push(['Confirmados', (m) => m.confirmados], ['Dispensados', (m) => m.dispensados]);
  }
  if (nivel === 'OPCIONAL') {
    colunas.push(['Marcaram', (m) => m.confirmados], ['Não marcaram', (m) => m.naoMarcados]);
  }

  return (
    <section aria-labelledby="resumo">
      <h2 id="resumo" className="sr-only">
        Resumo
      </h2>
      <Numeros
        itens={[
          ['Alunos no público', metricas.alcance],
          ['Leram', metricas.lidos],
          ...(nivel === 'OBRIGATORIO'
            ? ([['Dispensados', metricas.dispensados]] as Array<[string, number]>)
            : nivel === 'OPCIONAL'
              ? ([['Marcaram na agenda', metricas.confirmados]] as Array<[string, number]>)
              : []),
        ]}
      />
      <p className={lista.explicacao}>
        {porcentagem(metricas.taxaLeitura)} do público atual leu. Os números contam só quem está no
        público hoje.
      </p>
      {metricas.quebraPorTurma.length > 0 && (
        <div className={lista.rolagem}>
          <table className={lista.tabela}>
            <caption className="sr-only">Por turma</caption>
            <thead>
              <tr>
                <th scope="col">Turma</th>
                {colunas.map(([rotulo]) => (
                  <th key={rotulo} scope="col" data-numero>
                    {rotulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {metricas.quebraPorTurma.map((linha) => (
                <tr key={linha.turma.codigo}>
                  <th scope="row">{linha.turma.codigo}</th>
                  {colunas.map(([rotulo, valor]) => (
                    <td key={rotulo} data-numero>
                      {valor(linha)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Lista({ base, nivel }: { base: string; nivel: Nivel }) {
  const params = useSearchParams();
  const filtros = lerFiltros(params, ESQUEMA);
  const consulta = comFiltros(`${base}/participantes`, filtros);
  const { dados, erro, recarregar } = useConsulta<Pagina<Participante>>(consulta);
  const url = (extra: Partial<FiltrosDeParticipantes>) =>
    comFiltros(`${base}/participantes`, { ...filtros, ...extra });

  return (
    <section aria-labelledby="participantes" className={lista.secao}>
      <div className={lista.cabecalho}>
        <h2 id="participantes" className="text-2xl">
          Alunos
        </h2>
        <Exportar base={base} filtros={filtros} />
      </div>
      <FormularioDeFiltros key={url({})} filtros={filtros} nivel={nivel} limpar={url({ ...VAZIO })} />
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Ninguém com esses filtros.</p>
      ) : (
        <>
          <p role="status" className={lista.total}>
            {dados.meta.total === 1 ? '1 aluno' : `${dados.meta.total} alunos`}
          </p>
          <div className={lista.rolagem}>
            <table className={lista.tabela}>
              <thead>
                <tr>
                  <th scope="col">Aluno</th>
                  <th scope="col">Turma</th>
                  {nivel !== 'INFORMATIVO' && <th scope="col">Situação</th>}
                  <th scope="col">Leu em</th>
                  {nivel === 'OBRIGATORIO' && <th scope="col">Justificativa</th>}
                </tr>
              </thead>
              <tbody>
                {dados.dados.map((p) => (
                  <tr key={p.aluno.id}>
                    <td>
                      {p.aluno.nome}
                      <br />
                      <span className={lista.detalhe}>
                        {p.aluno.matricula ?? 'sem matrícula'}
                        {!p.aluno.ativo && ' · conta desativada'}
                        {!p.noPublicoAtual && ' · saiu do público'}
                      </span>
                    </td>
                    <td>{p.turma?.codigo ?? '—'}</td>
                    {nivel !== 'INFORMATIVO' && (
                      <td>
                        {p.status === null ? '—' : STATUS_DO_PARTICIPANTE[p.status]}
                        {p.status === 'DISPENSADO' && p.dispensadoEm !== null && (
                          <span className={lista.detalhe}>
                            <br />
                            {formatarMomento(p.dispensadoEm)}
                          </span>
                        )}
                        {p.status === 'CONFIRMADO' && p.marcadoEm !== null && (
                          <span className={lista.detalhe}>
                            <br />
                            marcou em {formatarMomento(p.marcadoEm)}
                          </span>
                        )}
                      </td>
                    )}
                    <td>{p.lidoEm === null ? 'Não leu' : formatarMomento(p.lidoEm)}</td>
                    {nivel === 'OBRIGATORIO' && <td>{p.justificativa ?? ''}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacao
            page={filtros.page}
            totalPaginas={dados.meta.totalPaginas}
            href={(page) => url({ page })}
          />
        </>
      )}
    </section>
  );
}

const VAZIO = {
  busca: '',
  status: '',
  lido: '',
  cursoId: '',
  serie: '',
  turno: '',
  ordenarPor: '',
  ordem: '',
  page: 1,
};

function FormularioDeFiltros({
  filtros,
  nivel,
  limpar,
}: {
  filtros: FiltrosDeParticipantes;
  nivel: Nivel;
  limpar: string;
}) {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { dados: cursos } = useConsulta<Curso[]>('/cursos?incluirInativos=true');
  const statusDoNivel = Object.fromEntries(
    STATUS_POR_NIVEL[nivel].map((s) => [s, STATUS_DO_PARTICIPANTE[s]]),
  );

  function aoFiltrar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const novos = doFormulario(evento.currentTarget, ESQUEMA);
    router.push(comFiltros(`/comunicados/${encodeURIComponent(params.id)}/participantes`, novos));
  }

  return (
    <form className={lista.filtros} role="search" onSubmit={aoFiltrar}>
      <label className={lista.busca}>
        Nome ou matrícula
        <input name="busca" type="search" defaultValue={filtros.busca} />
      </label>
      {nivel !== 'INFORMATIVO' && (
        <Selecao nome="status" rotulo="Situação" valor={filtros.status} opcoes={statusDoNivel} />
      )}
      <Selecao
        nome="lido"
        rotulo="Leitura"
        valor={filtros.lido}
        opcoes={{ true: 'Leram', false: 'Não leram' }}
      />
      <Selecao
        nome="cursoId"
        rotulo="Curso"
        valor={filtros.cursoId}
        opcoes={Object.fromEntries((cursos ?? []).map((curso) => [curso.id, curso.sigla]))}
      />
      <Selecao nome="serie" rotulo="Série" valor={filtros.serie} opcoes={SERIES} todos="Todas" />
      <Selecao nome="turno" rotulo="Turno" valor={filtros.turno} opcoes={TURNOS_MAIUSCULOS} />
      <Selecao
        nome="ordenarPor"
        rotulo="Ordenar por"
        valor={filtros.ordenarPor}
        opcoes={{ turma: 'Turma', status: 'Situação', lidoEm: 'Leitura' }}
        todos="Nome"
      />
      <button type="submit">Filtrar</button>
      <Link href={limpar}>Limpar</Link>
    </form>
  );
}

function Exportar({ base, filtros }: { base: string; filtros: FiltrosDeParticipantes }) {
  const { ocupado, erro, executar } = useAcao();
  const baixar = (formato: 'xlsx' | 'csv') =>
    void executar(() =>
      salvar(
        comFiltros(`${base}/participantes/exportar`, { ...filtros, page: 1, formato }),
        `participantes.${formato}`,
      ),
    );
  return (
    <div className={lista.acoes}>
      <button type="button" disabled={ocupado} onClick={() => baixar('xlsx')}>
        Baixar planilha (.xlsx)
      </button>
      <button type="button" disabled={ocupado} onClick={() => baixar('csv')}>
        CSV
      </button>
      {erro !== null && (
        <p role="alert" className={lista.erro}>
          {erro}
        </p>
      )}
    </div>
  );
}
