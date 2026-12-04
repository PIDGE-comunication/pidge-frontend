'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { SenhaParaEntregar } from '@/componentes/credencial/credencial';
import { CampoDaPagina, lista } from '@/componentes/lista/lista';
import { api } from '@/lib/api';
import { AJUDA_DA_MATRICULA, PADRAO_DA_MATRICULA } from '@/lib/matricula';
import { PAPEIS, SERIES, TURNOS_MAIUSCULOS } from '@/lib/rotulos';
import type { AnoLetivo, Curso, Papel, UsuarioCriado } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

/**
 * Aluno entra pela matrícula e o e-mail é opcional; gestão entra pelo e-mail
 * (§5.2 e §10, item 3). A senha provisória vem na resposta, uma vez.
 */
export default function NovoUsuario() {
  const [criado, setCriado] = useState<UsuarioCriado | null>(null);
  // Outra chave zera o formulário para cadastrar o próximo.
  const [vez, setVez] = useState(0);

  if (criado !== null) {
    const { usuario } = criado;
    return (
      <>
        <h1 className="text-4xl">Conta criada</h1>
        <SenhaParaEntregar
          nome={usuario.nome}
          login={usuario.matricula ?? usuario.email}
          senha={criado.senhaProvisoria}
        />
        <div className={lista.acoes}>
          <button
            type="button"
            className={lista.principal}
            onClick={() => {
              setCriado(null);
              setVez((n) => n + 1);
            }}
          >
            Cadastrar outra pessoa
          </button>
          <Link href={`/usuarios/${usuario.id}`} className={lista.link}>
            Abrir a conta
          </Link>
          <Link href="/usuarios" className={lista.link}>
            Voltar para usuários
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Link href="/usuarios" className={lista.link}>
        Usuários
      </Link>
      <h1 className="text-4xl">Novo usuário</h1>
      <p className={lista.explicacao}>
        Para cadastrar a escola inteira de uma vez, use a{' '}
        <Link href="/usuarios/importar" className={lista.link}>
          importação por planilha
        </Link>
        .
      </p>
      <Formulario key={vez} aoCriar={setCriado} />
    </>
  );
}

function Formulario({ aoCriar }: { aoCriar: (criado: UsuarioCriado) => void }) {
  const [papel, setPapel] = useState<Papel>('ALUNO');
  const { dados: cursos } = useConsulta<Curso[]>('/cursos');
  const { dados: anos } = useConsulta<AnoLetivo[]>('/anos-letivos');
  const { ocupado, erro, campos, executar } = useAcao();
  const aluno = papel === 'ALUNO';

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const texto = (nome: string) => String(dados.get(nome) ?? '').trim();
    const corpo: Record<string, unknown> = { nome: texto('nome'), papel };
    if (texto('email') !== '') corpo.email = texto('email');
    if (aluno) {
      corpo.matricula = texto('matricula');
      corpo.cursoId = texto('cursoId');
      corpo.serie = texto('serie');
      corpo.turno = texto('turno');
      if (texto('anoLetivo') !== '') corpo.anoLetivo = Number(texto('anoLetivo'));
    }
    void executar(async () => {
      aoCriar(await api<UsuarioCriado>('/usuarios', { metodo: 'POST', corpo }));
    });
  }

  const corrente = anos?.find((ano) => ano.corrente);

  return (
    <form className={lista.formulario} onSubmit={aoEnviar}>
      <CampoDaPagina rotulo="Papel" erros={campos.papel}>
        <select name="papel" value={papel} onChange={(evento) => setPapel(evento.target.value as Papel)}>
          {Object.entries(PAPEIS).map(([chave, texto]) => (
            <option key={chave} value={chave}>
              {texto}
            </option>
          ))}
        </select>
      </CampoDaPagina>
      <CampoDaPagina rotulo="Nome completo" erros={campos.nome}>
        <input name="nome" required maxLength={150} aria-invalid={campos.nome !== undefined} />
      </CampoDaPagina>
      {aluno && (
        <CampoDaPagina
          rotulo="Matrícula (RM)"
          ajuda={`${AJUDA_DA_MATRICULA} É com ela que o aluno entra.`}
          erros={campos.matricula}
        >
          <input
            name="matricula"
            required
            minLength={8}
            maxLength={8}
            pattern={PADRAO_DA_MATRICULA}
            title={AJUDA_DA_MATRICULA}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={campos.matricula !== undefined}
          />
        </CampoDaPagina>
      )}
      <CampoDaPagina
        rotulo={aluno ? 'E-mail (opcional)' : 'E-mail'}
        ajuda={aluno ? undefined : 'É com ele que a pessoa entra.'}
        erros={campos.email}
      >
        <input
          name="email"
          type="email"
          required={!aluno}
          autoComplete="off"
          aria-invalid={campos.email !== undefined}
        />
      </CampoDaPagina>
      {aluno && (
        <fieldset>
          <legend>Turma</legend>
          <CampoDaPagina rotulo="Curso" erros={campos.cursoId}>
            <select name="cursoId" required defaultValue="" aria-invalid={campos.cursoId !== undefined}>
              <option value="" disabled>
                Escolha
              </option>
              {(cursos ?? []).map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nome} ({curso.sigla})
                </option>
              ))}
            </select>
          </CampoDaPagina>
          <CampoDaPagina rotulo="Série" erros={campos.serie}>
            <select name="serie" required defaultValue="">
              <option value="" disabled>
                Escolha
              </option>
              {Object.entries(SERIES).map(([chave, texto]) => (
                <option key={chave} value={chave}>
                  {texto}
                </option>
              ))}
            </select>
          </CampoDaPagina>
          <CampoDaPagina rotulo="Turno" erros={campos.turno}>
            <select name="turno" required defaultValue="">
              <option value="" disabled>
                Escolha
              </option>
              {Object.entries(TURNOS_MAIUSCULOS).map(([chave, texto]) => (
                <option key={chave} value={chave}>
                  {texto}
                </option>
              ))}
            </select>
          </CampoDaPagina>
          <CampoDaPagina rotulo="Ano letivo" erros={campos.anoLetivo}>
            {/* A API exige o ano explícito; a chave remonta com o corrente já escolhido. */}
            <select
              key={corrente?.ano ?? 'carregando'}
              name="anoLetivo"
              required
              defaultValue={corrente?.ano ?? ''}
              aria-invalid={campos.anoLetivo !== undefined}
            >
              <option value="" disabled>
                Escolha
              </option>
              {(anos ?? []).map((ano) => (
                <option key={ano.ano} value={ano.ano}>
                  {ano.ano}
                  {ano.corrente ? ' (corrente)' : ''}
                </option>
              ))}
            </select>
          </CampoDaPagina>
        </fieldset>
      )}
      {erro !== null && (
        <p role="alert" className={lista.erro}>
          {erro}
        </p>
      )}
      <div className={lista.acoes}>
        <button type="submit" className={lista.principal} disabled={ocupado}>
          {ocupado ? 'Aguarde…' : 'Criar conta'}
        </button>
      </div>
    </form>
  );
}
