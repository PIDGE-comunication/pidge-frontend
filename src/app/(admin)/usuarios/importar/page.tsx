'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { CampoDaPagina, lista } from '@/componentes/lista/lista';
import { Numeros } from '@/componentes/painel/painel';
import { api, salvar } from '@/lib/api';
import type { ResultadoDaImportacao } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';

/** O mesmo teto da API: acima disso, nem adianta enviar. */
const TAMANHO_MAXIMO = 10 * 1024 * 1024;

/**
 * É como a escola inteira entra no sistema (§5.2). Reimportar é seguro: quem
 * já tem conta é ignorado ou, na virada de ano, ganha a matrícula nova.
 */
export default function Importar() {
  const envio = useAcao();
  const modelo = useAcao();
  const [resultado, setResultado] = useState<ResultadoDaImportacao | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const arquivo = new FormData(evento.currentTarget).get('arquivo');
    setAviso(null);
    if (!(arquivo instanceof File) || arquivo.size === 0) return setAviso('Escolha um arquivo.');
    if (arquivo.size > TAMANHO_MAXIMO) return setAviso('O arquivo passa de 10 MB.');
    const corpo = new FormData();
    corpo.set('arquivo', arquivo);
    setResultado(null);
    void envio.executar(async () => {
      setResultado(
        await api<ResultadoDaImportacao>('/usuarios/importar', { metodo: 'POST', corpo }),
      );
    });
  }

  return (
    <>
      <Link href="/usuarios" className={lista.link}>
        Usuários
      </Link>
      <h1 className="text-4xl">Importar planilha</h1>
      <div className={lista.explicacao}>
        <p>
          Uma linha por pessoa, em CSV ou XLSX, com as colunas do modelo. Alunos precisam de
          matrícula (RM, com 8 dígitos, como 20240018), curso (a sigla), série, turno e ano letivo; o e-mail deles é opcional. A gestão
          precisa de e-mail.
        </p>
        <p>
          Pode importar de novo sem medo: quem já tem conta é ignorado e, na virada de ano, ganha a
          matrícula do ano novo. As contas novas entram na{' '}
          <Link href="/usuarios/entregas" className={lista.link}>
            fila de entregas
          </Link>
          , onde se gera a senha de cada uma.
        </p>
      </div>
      <div className={lista.acoes}>
        <button
          type="button"
          disabled={modelo.ocupado}
          onClick={() =>
            void modelo.executar(() => salvar('/usuarios/importar/modelo', 'modelo-de-importacao.csv'))
          }
        >
          Baixar o modelo (.csv)
        </button>
        {modelo.erro !== null && (
          <p role="alert" className={lista.erro}>
            {modelo.erro}
          </p>
        )}
      </div>
      <form className={`${lista.formulario} ${lista.secao}`} onSubmit={aoEnviar}>
        <CampoDaPagina rotulo="Planilha" ajuda="CSV ou XLSX, até 10 MB.">
          <input
            name="arquivo"
            type="file"
            required
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          />
        </CampoDaPagina>
        {(aviso ?? envio.erro) !== null && (
          <p role="alert" className={lista.erro}>
            {aviso ?? envio.erro}
          </p>
        )}
        <div className={lista.acoes}>
          <button type="submit" className={lista.principal} disabled={envio.ocupado}>
            {envio.ocupado ? 'Importando…' : 'Importar'}
          </button>
        </div>
      </form>
      {resultado !== null && <Resultado resultado={resultado} />}
    </>
  );
}

function Resultado({ resultado }: { resultado: ResultadoDaImportacao }) {
  return (
    <section aria-labelledby="resultado" role="status" className={lista.secao}>
      <h2 id="resultado" className="text-2xl">
        Resultado
      </h2>
      <Numeros
        itens={[
          ['Contas criadas', resultado.criados],
          ['Matriculadas no ano', resultado.matriculados],
          ['Ignoradas', resultado.ignorados],
          ['Linhas com erro', resultado.erros.length],
        ]}
      />
      {resultado.criados > 0 && (
        <p>
          As contas criadas precisam de senha.{' '}
          <Link href="/usuarios/entregas" className={lista.link}>
            Ir para a fila de entregas
          </Link>
        </p>
      )}
      {resultado.erros.length > 0 && (
        <div className={lista.rolagem}>
          <table className={lista.tabela}>
            <caption className="sr-only">Linhas com erro</caption>
            <thead>
              <tr>
                <th scope="col" data-numero>
                  Linha
                </th>
                <th scope="col">Motivo</th>
              </tr>
            </thead>
            <tbody>
              {resultado.erros.map((erro) => (
                <tr key={`${erro.linha}-${erro.motivo}`}>
                  <td data-numero>{erro.linha}</td>
                  <td>{erro.motivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
