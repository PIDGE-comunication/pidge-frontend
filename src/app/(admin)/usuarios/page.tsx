'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, type FormEvent } from 'react';

import { lista, Paginacao, Selecao } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { comFiltros, doFormulario, lerFiltros, type Filtros } from '@/lib/filtros';
import { formatarMomento } from '@/lib/formato';
import { codigoDaTurma, PAPEIS, SERIES, TURNOS_MAIUSCULOS } from '@/lib/rotulos';
import type { Curso, Pagina, UsuarioResumido } from '@/lib/tipos';
import { useConsulta } from '@/lib/use-consulta';

export default function Usuarios() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Lista />
    </Suspense>
  );
}

const ESQUEMA = {
  busca: 'texto',
  papel: PAPEIS,
  ativo: 'booleano',
  cursoId: 'id',
  serie: SERIES,
  turno: TURNOS_MAIUSCULOS,
} as const;

function Lista() {
  const params = useSearchParams();
  const filtros = lerFiltros(params, ESQUEMA);
  const { dados, erro, recarregar } = useConsulta<Pagina<UsuarioResumido>>(
    comFiltros('/usuarios', { ...filtros, ordenarPor: 'nome' }),
  );
  const { dados: entregas } = useConsulta<Pagina<unknown>>('/usuarios/entregas-pendentes?limite=1');
  const pendentes = entregas?.meta.total ?? 0;

  return (
    <>
      <div className={lista.cabecalho}>
        <h1 className="text-4xl">Usuários</h1>
        <div className={lista.acoes}>
          <Link href="/usuarios/importar" className={lista.link}>
            Importar planilha
          </Link>
          <Link href="/usuarios/novo" className={lista.botaoLink}>
            Novo usuário
          </Link>
        </div>
      </div>
      {pendentes > 0 && (
        <p className={lista.quadro}>
          <span>
            {pendentes === 1
              ? '1 pessoa espera uma senha para entrar.'
              : `${pendentes} pessoas esperam uma senha para entrar.`}{' '}
            <Link href="/usuarios/entregas" className={lista.link}>
              Ver a fila de entregas
            </Link>
          </span>
        </p>
      )}
      <FormularioDeFiltros key={comFiltros('/usuarios', filtros)} filtros={filtros} />
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Ninguém com esses filtros.</p>
      ) : (
        <>
          <p role="status" className={lista.total}>
            {dados.meta.total === 1 ? '1 usuário' : `${dados.meta.total} usuários`}
          </p>
          <div className={lista.rolagem}>
            <table className={lista.tabela}>
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Entra com</th>
                  <th scope="col">Papel</th>
                  <th scope="col">Último acesso</th>
                </tr>
              </thead>
              <tbody>
                {dados.dados.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>
                      <Link href={`/usuarios/${usuario.id}`} className={lista.titulo}>
                        {usuario.nome}
                      </Link>
                      {(!usuario.ativo || usuario.precisaTrocarSenha) && (
                        <span className={lista.detalhe}>
                          <br />
                          {!usuario.ativo ? 'Desativado' : 'Ainda não criou a senha'}
                        </span>
                      )}
                    </td>
                    <td>{usuario.matricula ?? usuario.email ?? '—'}</td>
                    <td>
                      {PAPEIS[usuario.papel]}
                      {usuario.perfilAluno !== null && ` · ${codigoDaTurma(usuario.perfilAluno)}`}
                    </td>
                    <td>{usuario.ultimoLoginEm === null ? 'Nunca' : formatarMomento(usuario.ultimoLoginEm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacao
            page={filtros.page}
            totalPaginas={dados.meta.totalPaginas}
            href={(page) => comFiltros('/usuarios', { ...filtros, page })}
          />
        </>
      )}
    </>
  );
}

function FormularioDeFiltros({ filtros }: { filtros: Filtros<typeof ESQUEMA> }) {
  const router = useRouter();
  const { dados: cursos } = useConsulta<Curso[]>('/cursos?incluirInativos=true');

  function aoFiltrar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    router.push(comFiltros('/usuarios', doFormulario(evento.currentTarget, ESQUEMA)));
  }

  return (
    <form className={lista.filtros} role="search" onSubmit={aoFiltrar}>
      <label className={lista.busca}>
        Nome, e-mail ou matrícula
        <input name="busca" type="search" defaultValue={filtros.busca} />
      </label>
      <Selecao nome="papel" rotulo="Papel" valor={filtros.papel} opcoes={PAPEIS} />
      <Selecao
        nome="ativo"
        rotulo="Conta"
        valor={filtros.ativo}
        opcoes={{ true: 'Ativas', false: 'Desativadas' }}
        todos="Todas"
      />
      <Selecao
        nome="cursoId"
        rotulo="Curso"
        valor={filtros.cursoId}
        opcoes={Object.fromEntries((cursos ?? []).map((curso) => [curso.id, curso.sigla]))}
      />
      <Selecao nome="serie" rotulo="Série" valor={filtros.serie} opcoes={SERIES} todos="Todas" />
      <Selecao nome="turno" rotulo="Turno" valor={filtros.turno} opcoes={TURNOS_MAIUSCULOS} />
      <button type="submit">Filtrar</button>
      <Link href="/usuarios">Limpar</Link>
    </form>
  );
}
