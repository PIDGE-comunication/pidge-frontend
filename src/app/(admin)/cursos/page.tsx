'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Dialogo } from '@/componentes/dialogo/dialogo';
import { CampoDaPagina, lista } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { diaNaEscola, inicioDoDia, somarDias } from '@/lib/agenda';
import { api } from '@/lib/api';
import type { AnoLetivo, Curso } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function CursosEAnos() {
  return (
    <>
      <h1 className="text-4xl">Cursos e anos letivos</h1>
      <Cursos />
      <AnosLetivos />
    </>
  );
}

/* ───────────────────────── Cursos ───────────────────────── */

function Cursos() {
  const { dados: cursos, erro, recarregar } = useConsulta<Curso[]>('/cursos?incluirInativos=true');
  const [editando, setEditando] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState<Curso | null>(null);
  const acao = useAcao();

  return (
    <section className={lista.secao} aria-labelledby="cursos">
      <h2 id="cursos">Cursos</h2>
      <p className={lista.explicacao}>
        Desativar um curso é parar de oferecê-lo: quem já está nele continua recebendo tudo até se
        formar, mas ninguém novo entra. Só dá para excluir curso sem nenhum aluno.
      </p>
      {cursos === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <ul>
          {cursos.map((curso) =>
            editando === curso.id ? (
              <li key={curso.id} className={lista.item}>
                <FormularioDeCurso
                  curso={curso}
                  aoSalvar={() => {
                    setEditando(null);
                    recarregar();
                  }}
                  aoCancelar={() => setEditando(null)}
                />
              </li>
            ) : (
              <li key={curso.id} className={lista.item}>
                <span className={lista.linhaFina} data-destaque={!curso.ativo || undefined}>
                  {curso.sigla}
                  {!curso.ativo && ' · desativado'}
                </span>
                <span className={lista.titulo}>{curso.nome}</span>
                <div className={lista.acoes}>
                  <button type="button" disabled={acao.ocupado} onClick={() => setEditando(curso.id)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={acao.ocupado}
                    onClick={() =>
                      void acao.executar(async () => {
                        await api(`/cursos/${curso.id}`, {
                          metodo: 'PATCH',
                          corpo: { ativo: !curso.ativo },
                        });
                        recarregar();
                      })
                    }
                  >
                    {curso.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                  <button
                    type="button"
                    disabled={acao.ocupado}
                    onClick={() => {
                      acao.limparErro();
                      setExcluindo(curso);
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
      {acao.erro !== null && excluindo === null && (
        <p role="alert" className={lista.erro}>
          {acao.erro}
        </p>
      )}
      {editando === null && <NovoCurso aoCriar={recarregar} />}
      {excluindo !== null && (
        <Dialogo
          titulo={`Excluir ${excluindo.nome}?`}
          confirmar="Excluir"
          ocupado={acao.ocupado}
          erro={acao.erro}
          aoFechar={() => {
            acao.limparErro();
            setExcluindo(null);
          }}
          aoConfirmar={() =>
            void acao
              .executar(async () => {
                await api(`/cursos/${excluindo.id}`, { metodo: 'DELETE' });
                recarregar();
              })
              .then((deu) => {
                if (deu) setExcluindo(null);
              })
          }
        >
          <p>Se o curso tiver alunos, a exclusão é recusada; nesse caso, desative-o.</p>
        </Dialogo>
      )}
    </section>
  );
}

function NovoCurso({ aoCriar }: { aoCriar: () => void }) {
  const [vez, setVez] = useState(0);
  return (
    <details className={lista.secao}>
      <summary className={lista.link}>Cadastrar curso</summary>
      <FormularioDeCurso
        key={vez}
        curso={null}
        aoSalvar={() => {
          setVez((n) => n + 1);
          aoCriar();
        }}
      />
    </details>
  );
}

function FormularioDeCurso({
  curso,
  aoSalvar,
  aoCancelar,
}: {
  curso: Curso | null;
  aoSalvar: () => void;
  aoCancelar?: () => void;
}) {
  const { ocupado, erro, campos, executar } = useAcao();

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const corpo = {
      nome: String(dados.get('nome')).trim(),
      sigla: String(dados.get('sigla')).trim().toUpperCase(),
    };
    void executar(async () => {
      await api(curso === null ? '/cursos' : `/cursos/${curso.id}`, {
        metodo: curso === null ? 'POST' : 'PATCH',
        corpo,
      });
      aoSalvar();
    });
  }

  return (
    <form className={lista.formulario} onSubmit={aoEnviar}>
      <CampoDaPagina rotulo="Nome" erros={campos.nome}>
        <input name="nome" required maxLength={120} defaultValue={curso?.nome} />
      </CampoDaPagina>
      <CampoDaPagina
        rotulo="Sigla"
        ajuda="De 2 a 10 letras. Aparece no código da turma, como DS1M."
        erros={campos.sigla}
      >
        <input
          name="sigla"
          required
          minLength={2}
          maxLength={10}
          autoCapitalize="characters"
          defaultValue={curso?.sigla}
        />
      </CampoDaPagina>
      <div className={lista.acoes}>
        <button type="submit" className={lista.principal} disabled={ocupado}>
          {ocupado ? 'Aguarde…' : curso === null ? 'Cadastrar' : 'Salvar'}
        </button>
        {aoCancelar !== undefined && (
          <button type="button" onClick={aoCancelar} disabled={ocupado}>
            Cancelar
          </button>
        )}
        {erro !== null && (
          <p role="alert" className={lista.erro}>
            {erro}
          </p>
        )}
      </div>
    </form>
  );
}

/* ─────────────────────── Anos letivos ─────────────────────── */

/** O ano vai da 0h do primeiro dia ao último segundo do último, no fuso da escola. */
function janela(inicio: string, fim: string): { inicioEm: string; fimEm: string } {
  const fimEm = new Date(new Date(inicioDoDia(somarDias(fim, 1))).getTime() - 1000);
  return { inicioEm: inicioDoDia(inicio), fimEm: fimEm.toISOString() };
}

const dataCurta = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', dateStyle: 'long' });
function dia(instante: string): string {
  return dataCurta.format(new Date(`${diaNaEscola(new Date(instante))}T00:00:00Z`));
}

function AnosLetivos() {
  const { dados: anos, erro, recarregar } = useConsulta<AnoLetivo[]>('/anos-letivos');
  const [editando, setEditando] = useState<number | null>(null);
  const [virando, setVirando] = useState<AnoLetivo | null>(null);
  const acao = useAcao();
  const ordenados = [...(anos ?? [])].sort((a, b) => b.ano - a.ano);

  return (
    <section className={lista.secao} aria-labelledby="anos">
      <h2 id="anos">Anos letivos</h2>
      <p className={lista.explicacao}>
        O ano corrente decide quais matrículas os comunicados alcançam. Na virada, importe a{' '}
        <Link href="/usuarios/importar" className={lista.link}>
          planilha
        </Link>{' '}
        com o ano novo (quem passou e quem repete) e então torne o ano novo corrente.
      </p>
      {anos === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : ordenados.length === 0 ? (
        <p className={lista.vazio}>Nenhum ano cadastrado. Sem ano corrente, não há como publicar.</p>
      ) : (
        <ul>
          {ordenados.map((ano) => (
            <li key={ano.ano} className={lista.item}>
              {editando === ano.ano ? (
                <FormularioDeAno
                  ano={ano}
                  aoSalvar={() => {
                    setEditando(null);
                    recarregar();
                  }}
                  aoCancelar={() => setEditando(null)}
                />
              ) : (
                <>
                  <span className={lista.linhaFina} data-destaque={ano.corrente || undefined}>
                    {ano.corrente ? 'Corrente' : 'Outro ano'}
                  </span>
                  <span className={lista.titulo}>{ano.ano}</span>
                  <span className={lista.detalhe}>
                    De {dia(ano.inicioEm)} a {dia(ano.fimEm)}
                  </span>
                  <div className={lista.acoes}>
                    <button type="button" onClick={() => setEditando(ano.ano)}>
                      Ajustar datas
                    </button>
                    {!ano.corrente && (
                      <button
                        type="button"
                        className={lista.principal}
                        onClick={() => {
                          acao.limparErro();
                          setVirando(ano);
                        }}
                      >
                        Tornar corrente
                      </button>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {editando === null && <NovoAno aoCriar={recarregar} />}
      {virando !== null && (
        <Dialogo
          titulo={`Tornar ${virando.ano} o ano corrente?`}
          confirmar="Tornar corrente"
          ocupado={acao.ocupado}
          erro={acao.erro}
          aoFechar={() => {
            acao.limparErro();
            setVirando(null);
          }}
          aoConfirmar={() =>
            void acao
              .executar(async () => {
                await api(`/anos-letivos/${virando.ano}/tornar-corrente`, { metodo: 'POST' });
                recarregar();
              })
              .then((deu) => {
                if (deu) setVirando(null);
              })
          }
        >
          <p>
            Comunicados novos passam a ser de {virando.ano} e a alcançar só as matrículas desse
            ano. Quem ainda não foi matriculado em {virando.ano} fica fora dos públicos até a
            importação.
          </p>
        </Dialogo>
      )}
    </section>
  );
}

function NovoAno({ aoCriar }: { aoCriar: () => void }) {
  const [vez, setVez] = useState(0);
  return (
    <details className={lista.secao}>
      <summary className={lista.link}>Cadastrar ano letivo</summary>
      <FormularioDeAno
        key={vez}
        ano={null}
        aoSalvar={() => {
          setVez((n) => n + 1);
          aoCriar();
        }}
      />
    </details>
  );
}

function FormularioDeAno({
  ano,
  aoSalvar,
  aoCancelar,
}: {
  ano: AnoLetivo | null;
  aoSalvar: () => void;
  aoCancelar?: () => void;
}) {
  const { ocupado, erro, campos, executar } = useAcao();

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const datas = janela(String(dados.get('inicio')), String(dados.get('fim')));
    void executar(async () => {
      if (ano === null) {
        await api('/anos-letivos', {
          metodo: 'POST',
          corpo: { ano: Number(dados.get('ano')), ...datas },
        });
      } else {
        await api(`/anos-letivos/${ano.ano}`, { metodo: 'PATCH', corpo: datas });
      }
      aoSalvar();
    });
  }

  const proximo = new Date().getFullYear() + 1;
  return (
    <form className={lista.formulario} onSubmit={aoEnviar}>
      {ano === null && (
        <CampoDaPagina rotulo="Ano" erros={campos.ano}>
          <input name="ano" type="number" required min={2000} max={2100} defaultValue={proximo} />
        </CampoDaPagina>
      )}
      <CampoDaPagina rotulo="Primeiro dia" erros={campos.inicioEm}>
        <input
          name="inicio"
          type="date"
          required
          defaultValue={ano === null ? undefined : diaNaEscola(new Date(ano.inicioEm))}
        />
      </CampoDaPagina>
      <CampoDaPagina rotulo="Último dia" erros={campos.fimEm}>
        <input
          name="fim"
          type="date"
          required
          defaultValue={ano === null ? undefined : diaNaEscola(new Date(ano.fimEm))}
        />
      </CampoDaPagina>
      <div className={lista.acoes}>
        <button type="submit" className={lista.principal} disabled={ocupado}>
          {ocupado ? 'Aguarde…' : ano === null ? 'Cadastrar' : 'Salvar'}
        </button>
        {aoCancelar !== undefined && (
          <button type="button" onClick={aoCancelar} disabled={ocupado}>
            Cancelar
          </button>
        )}
        {erro !== null && (
          <p role="alert" className={lista.erro}>
            {erro}
          </p>
        )}
      </div>
    </form>
  );
}
