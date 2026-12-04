'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { SenhaParaEntregar } from '@/componentes/credencial/credencial';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { CampoDaPagina, lista } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { api } from '@/lib/api';
import { formatarMomento, formatarPeriodo } from '@/lib/formato';
import { AJUDA_DA_MATRICULA, PADRAO_DA_MATRICULA } from '@/lib/matricula';
import { codigoDaTurma, NIVEIS, PAPEIS, SERIES, TURNOS_MAIUSCULOS } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type {
  Curso,
  ItemDeAgendaAuditado,
  MatriculaDoAluno,
  Pagina,
  UsuarioDetalhado,
} from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function DetalheDoUsuario() {
  const { id } = useParams<{ id: string }>();
  return <Detalhe key={id} id={id} />;
}

function Detalhe({ id }: { id: string }) {
  const { estado } = useSessao();
  const base = `/usuarios/${encodeURIComponent(id)}`;
  const { dados: usuario, erro, recarregar, definir } = useConsulta<UsuarioDetalhado>(base);
  if (estado.fase !== 'dentro') return null;

  return (
    <>
      <Link href="/usuarios" className={lista.link}>
        Usuários
      </Link>
      {usuario === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <>
          <Cabecalho usuario={usuario} />
          <Acoes
            usuario={usuario}
            propria={usuario.id === estado.eu.usuario.id}
            definir={definir}
          />
          <Dados usuario={usuario} definir={definir} />
          <Credenciais usuario={usuario} definir={definir} />
          {usuario.papel === 'ALUNO' && (
            <>
              <Matriculas perfis={usuario.perfisAluno} />
              <AgendaDoAluno base={base} />
            </>
          )}
        </>
      )}
    </>
  );
}

/** A matrícula que vale: a do ano mais recente. */
function matriculaAtual(perfis: MatriculaDoAluno[]): MatriculaDoAluno | null {
  return perfis.reduce<MatriculaDoAluno | null>(
    (atual, perfil) => (atual === null || perfil.anoLetivo > atual.anoLetivo ? perfil : atual),
    null,
  );
}

function Cabecalho({ usuario }: { usuario: UsuarioDetalhado }) {
  const atual = matriculaAtual(usuario.perfisAluno);
  return (
    <>
      <p className={lista.linhaFina} data-destaque={!usuario.ativo || undefined}>
        {PAPEIS[usuario.papel]}
        {atual !== null && ` · ${codigoDaTurma(atual)} em ${atual.anoLetivo}`}
        {!usuario.ativo && ' · conta desativada'}
      </p>
      <h1 className="text-4xl">{usuario.nome}</h1>
      <p className={lista.detalhe}>
        Entra com {usuario.matricula ?? usuario.email ?? '—'} ·{' '}
        {usuario.precisaTrocarSenha
          ? 'ainda não criou a própria senha'
          : usuario.ultimoLoginEm === null
            ? 'nunca entrou'
            : `último acesso em ${formatarMomento(usuario.ultimoLoginEm)}`}{' '}
        · conta criada em {formatarMomento(usuario.criadoEm)} ·{' '}
        <Link href={`/auditoria?atorId=${usuario.id}`} className={lista.link}>
          o que esta pessoa fez
        </Link>
      </p>
    </>
  );
}

type AcaoDaConta = 'senha' | 'desativar' | 'reativar' | 'excluir';

function Acoes({
  usuario,
  propria,
  definir,
}: {
  usuario: UsuarioDetalhado;
  propria: boolean;
  definir: (usuario: UsuarioDetalhado) => void;
}) {
  const router = useRouter();
  const { ocupado, erro, executar, limparErro } = useAcao();
  const [confirmando, setConfirmando] = useState<AcaoDaConta | null>(null);
  const [senha, setSenha] = useState<string | null>(null);
  const base = `/usuarios/${usuario.id}`;
  const aluno = usuario.papel === 'ALUNO';

  const textos: Record<AcaoDaConta, { botao: string; titulo: string; consequencia: string }> = {
    senha: {
      botao: 'Gerar senha provisória',
      titulo: 'Gerar uma senha provisória?',
      consequencia:
        'A senha atual deixa de valer e a pessoa cria uma nova no próximo acesso. Pendências de entrega dela são fechadas.',
    },
    desativar: {
      botao: 'Desativar',
      titulo: 'Desativar a conta?',
      consequencia: 'A pessoa não consegue mais entrar. O histórico continua guardado.',
    },
    reativar: {
      botao: 'Reativar',
      titulo: 'Reativar a conta?',
      consequencia: aluno
        ? 'A pessoa volta a entrar, e os obrigatórios da turma dela voltam para a agenda.'
        : 'A pessoa volta a entrar.',
    },
    excluir: {
      botao: 'Excluir',
      titulo: 'Excluir a conta?',
      consequencia:
        'A conta some das listas e o e-mail é apagado. Dispensas e leituras ficam no histórico dos comunicados.',
    },
  };

  async function realizar(acao: AcaoDaConta): Promise<void> {
    switch (acao) {
      case 'senha': {
        const resposta = await api<{ senhaProvisoria: string }>(`${base}/resetar-senha`, {
          metodo: 'POST',
        });
        setSenha(resposta.senhaProvisoria);
        definir({ ...usuario, precisaTrocarSenha: true });
        return;
      }
      case 'desativar':
      case 'reativar':
        definir(
          await api<UsuarioDetalhado>(`${base}/status`, {
            metodo: 'PATCH',
            corpo: { ativo: acao === 'reativar' },
          }),
        );
        return;
      case 'excluir':
        await api(base, { metodo: 'DELETE' });
        router.replace('/usuarios');
    }
  }

  // Ninguém desativa nem exclui a própria conta (§5.2.2).
  const acoes: AcaoDaConta[] = [];
  if (usuario.ativo) acoes.push('senha');
  if (!propria) acoes.push(usuario.ativo ? 'desativar' : 'reativar', 'excluir');

  return (
    <>
      {senha !== null && (
        <SenhaParaEntregar nome={usuario.nome} login={usuario.matricula ?? usuario.email} senha={senha} />
      )}
      <div className={`${lista.acoes} ${lista.secao}`}>
        {acoes.map((acao) => (
          <button
            key={acao}
            type="button"
            className={acao === 'senha' ? lista.principal : undefined}
            disabled={ocupado}
            onClick={() => {
              limparErro();
              setSenha(null);
              setConfirmando(acao);
            }}
          >
            {textos[acao].botao}
          </button>
        ))}
      </div>
      {confirmando !== null && (
        <Dialogo
          titulo={textos[confirmando].titulo}
          confirmar={textos[confirmando].botao}
          ocupado={ocupado}
          erro={erro}
          aoFechar={() => {
            limparErro();
            setConfirmando(null);
          }}
          aoConfirmar={() =>
            void executar(() => realizar(confirmando)).then((deu) => {
              if (deu) setConfirmando(null);
            })
          }
        >
          <p>{textos[confirmando].consequencia}</p>
        </Dialogo>
      )}
    </>
  );
}

function Dados({
  usuario,
  definir,
}: {
  usuario: UsuarioDetalhado;
  definir: (usuario: UsuarioDetalhado) => void;
}) {
  const { dados: cursos } = useConsulta<Curso[]>('/cursos?incluirInativos=true');
  const { ocupado, erro, campos, executar } = useAcao();
  const [salvo, setSalvo] = useState(false);
  const atual = matriculaAtual(usuario.perfisAluno);

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const corpo: Record<string, string> = {};
    const nome = String(dados.get('nome')).trim();
    if (nome !== usuario.nome) corpo.nome = nome;
    if (atual !== null) {
      for (const [campo, antes] of [
        ['cursoId', atual.curso.id],
        ['serie', atual.serie],
        ['turno', atual.turno],
      ] as const) {
        const valor = String(dados.get(campo));
        if (valor !== antes) corpo[campo] = valor;
      }
    }
    setSalvo(false);
    if (Object.keys(corpo).length === 0) return;
    void executar(async () => {
      definir(await api<UsuarioDetalhado>(`/usuarios/${usuario.id}`, { metodo: 'PATCH', corpo }));
      setSalvo(true);
    });
  }

  return (
    <section className={lista.secao} aria-labelledby="dados">
      <h2 id="dados">Dados</h2>
      <form className={lista.formulario} onSubmit={aoEnviar}>
        <CampoDaPagina rotulo="Nome completo" erros={campos.nome}>
          <input name="nome" required maxLength={150} defaultValue={usuario.nome} />
        </CampoDaPagina>
        {atual !== null && (
          <fieldset>
            <legend>Turma em {atual.anoLetivo}</legend>
            <CampoDaPagina
              rotulo="Curso"
              ajuda="Trocar de turma refaz a agenda do aluno com os obrigatórios da turma nova."
              erros={campos.cursoId}
            >
              <select name="cursoId" defaultValue={atual.curso.id}>
                {(cursos ?? [atual.curso]).map((curso) => (
                  <option key={curso.id} value={curso.id}>
                    {curso.nome} ({curso.sigla})
                    {'ativo' in curso && !curso.ativo ? ' — desativado' : ''}
                  </option>
                ))}
              </select>
            </CampoDaPagina>
            <CampoDaPagina rotulo="Série" erros={campos.serie}>
              <select name="serie" defaultValue={atual.serie}>
                {Object.entries(SERIES).map(([chave, texto]) => (
                  <option key={chave} value={chave}>
                    {texto}
                  </option>
                ))}
              </select>
            </CampoDaPagina>
            <CampoDaPagina rotulo="Turno" erros={campos.turno}>
              <select name="turno" defaultValue={atual.turno}>
                {Object.entries(TURNOS_MAIUSCULOS).map(([chave, texto]) => (
                  <option key={chave} value={chave}>
                    {texto}
                  </option>
                ))}
              </select>
            </CampoDaPagina>
          </fieldset>
        )}
        <div className={lista.acoes}>
          <button type="submit" disabled={ocupado}>
            {ocupado ? 'Aguarde…' : 'Salvar dados'}
          </button>
          {salvo && (
            <p role="status" className={lista.sucesso}>
              Salvo.
            </p>
          )}
          {erro !== null && (
            <p role="alert" className={lista.erro}>
              {erro}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function Credenciais({
  usuario,
  definir,
}: {
  usuario: UsuarioDetalhado;
  definir: (usuario: UsuarioDetalhado) => void;
}) {
  const { ocupado, erro, campos, executar } = useAcao();
  const [resultado, setResultado] = useState<string | null>(null);
  const aluno = usuario.papel === 'ALUNO';

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const corpo: Record<string, string | null> = {};
    const email = String(dados.get('email') ?? '').trim();
    // Aluno pode ficar sem e-mail (§5.2.2): vazio é tirar.
    if (email !== (usuario.email ?? '')) corpo.email = email === '' ? null : email;
    if (aluno) {
      const matricula = String(dados.get('matricula') ?? '').trim();
      if (matricula !== (usuario.matricula ?? '')) corpo.matricula = matricula;
    }
    setResultado(null);
    if (Object.keys(corpo).length === 0) return;
    void executar(async () => {
      const resposta = await api<{ usuario: UsuarioDetalhado; sessoesEncerradas: number }>(
        `/usuarios/${usuario.id}/credenciais`,
        { metodo: 'PATCH', corpo },
      );
      definir(resposta.usuario);
      setResultado(
        resposta.sessoesEncerradas === 0
          ? 'Salvo.'
          : `Salvo. ${resposta.sessoesEncerradas === 1 ? 'Uma sessão aberta foi encerrada' : `${resposta.sessoesEncerradas} sessões abertas foram encerradas`}.`,
      );
    });
  }

  return (
    <section className={lista.secao} aria-labelledby="credenciais">
      <h2 id="credenciais">Como entra</h2>
      <p className={lista.explicacao}>
        Mudar {aluno ? 'a matrícula ou o e-mail' : 'o e-mail'} encerra as sessões abertas da pessoa.
      </p>
      <form className={lista.formulario} onSubmit={aoEnviar}>
        {aluno && (
          <CampoDaPagina rotulo="Matrícula (RM)" ajuda={AJUDA_DA_MATRICULA} erros={campos.matricula}>
            <input
              name="matricula"
              required
              minLength={8}
              maxLength={8}
              pattern={PADRAO_DA_MATRICULA}
              title={AJUDA_DA_MATRICULA}
              inputMode="numeric"
              autoComplete="off"
              defaultValue={usuario.matricula ?? ''}
            />
          </CampoDaPagina>
        )}
        <CampoDaPagina
          rotulo={aluno ? 'E-mail (opcional)' : 'E-mail'}
          ajuda={aluno ? 'Deixe vazio para tirar o e-mail.' : undefined}
          erros={campos.email}
        >
          <input
            name="email"
            type="email"
            required={!aluno}
            autoComplete="off"
            defaultValue={usuario.email ?? ''}
          />
        </CampoDaPagina>
        <div className={lista.acoes}>
          <button type="submit" disabled={ocupado}>
            {ocupado ? 'Aguarde…' : 'Salvar'}
          </button>
          {resultado !== null && (
            <p role="status" className={lista.sucesso}>
              {resultado}
            </p>
          )}
          {erro !== null && (
            <p role="alert" className={lista.erro}>
              {erro}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function Matriculas({ perfis }: { perfis: MatriculaDoAluno[] }) {
  const ordenados = [...perfis].sort((a, b) => b.anoLetivo - a.anoLetivo);
  return (
    <section className={lista.secao} aria-labelledby="matriculas">
      <h2 id="matriculas">Matrículas</h2>
      {ordenados.length === 0 ? (
        <p className={lista.vazio}>Nenhuma matrícula.</p>
      ) : (
        <ul>
          {ordenados.map((perfil) => (
            <li key={perfil.id} className={lista.item}>
              <span>
                <strong>{perfil.anoLetivo}</strong> · {codigoDaTurma(perfil)} — {perfil.curso.nome},{' '}
                {SERIES[perfil.serie]}, {TURNOS_MAIUSCULOS[perfil.turno].toLowerCase()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** A agenda como o aluno a tem, para auditoria (§5.2). */
function AgendaDoAluno({ base }: { base: string }) {
  const [page, setPage] = useState(1);
  const { dados, erro, recarregar } = useConsulta<Pagina<ItemDeAgendaAuditado>>(
    `${base}/agenda?page=${page}&ordem=desc`,
  );
  return (
    <section className={lista.secao} aria-labelledby="agenda">
      <h2 id="agenda">Agenda e leituras</h2>
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Nada na agenda nem lido ainda.</p>
      ) : (
        <>
          <ul>
            {dados.dados.map((item) => (
              <li key={item.id} className={lista.item}>
                <span
                  className={lista.linhaFina}
                  data-destaque={item.comunicado.nivel === 'OBRIGATORIO' || undefined}
                >
                  {NIVEIS[item.comunicado.nivel]}
                  {item.status === 'DISPENSADO'
                    ? ` · dispensado em ${formatarMomento(item.dispensadoEm)}`
                    : item.automatico
                      ? ' · na agenda'
                      : ''}
                  {item.lidoEm === null ? ' · não leu' : ` · leu em ${formatarMomento(item.lidoEm)}`}
                </span>
                <Link href={`/comunicados/${item.comunicado.id}`} className={lista.titulo}>
                  {item.comunicado.titulo}
                </Link>
                <span className={lista.detalhe}>
                  {formatarPeriodo(item.comunicado.inicioEvento, item.comunicado.fimEvento)}
                  {item.comunicado.local !== null && ` · ${item.comunicado.local}`}
                </span>
                {item.justificativa !== null && <span>Justificativa: {item.justificativa}</span>}
              </li>
            ))}
          </ul>
          <PaginacaoLocal page={page} total={dados.meta.totalPaginas} ir={setPage} />
        </>
      )}
    </section>
  );
}

/** Página dentro da página: a URL fica com a conta, não com a página da agenda. */
function PaginacaoLocal({ page, total, ir }: { page: number; total: number; ir: (n: number) => void }) {
  if (total <= 1) return null;
  return (
    <div className={lista.paginacao}>
      {page > 1 && (
        <button type="button" className={lista.link} onClick={() => ir(page - 1)}>
          Anterior
        </button>
      )}
      <span>
        Página {page} de {total}
      </span>
      {page < total && (
        <button type="button" className={lista.link} onClick={() => ir(page + 1)}>
          Próxima
        </button>
      )}
    </div>
  );
}
