'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import estilos from '../comunicados.module.css';
import { AcoesDaGestao } from './acoes-da-gestao';
import { AcoesDoAluno } from './acoes-do-aluno';
import { Markdown } from '@/componentes/markdown/markdown';
import { Espera } from '@/componentes/painel/painel';
import { baixar } from '@/lib/api';
import { formatarPeriodo } from '@/lib/formato';
import { NIVEIS, rotuloDoSegmento, STATUS } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type { Anexo, ComunicadoDetalhado } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function DetalheDoComunicado() {
  const { id } = useParams<{ id: string }>();
  // Com outra chave, diálogo e erro de um comunicado não passam para o próximo.
  return <Detalhe key={id} id={id} />;
}

function Detalhe({ id }: { id: string }) {
  const { estado } = useSessao();
  const consulta = useConsulta<ComunicadoDetalhado>(`/comunicados/${encodeURIComponent(id)}`);
  const { dados: comunicado, erro, recarregar, definir } = consulta;
  if (estado.fase !== 'dentro') return null;
  const { usuario, permissoes } = estado.eu;
  const aluno = usuario.papel === 'ALUNO';

  return (
    <>
      <Link href="/comunicados" className={estilos.voltar}>
        Todos os comunicados
      </Link>
      {comunicado === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <article className={estilos.artigo}>
          <p className={estilos.nivel} data-nivel={comunicado.nivel}>
            {NIVEIS[comunicado.nivel]}
            {(!aluno || comunicado.status === 'ARQUIVADO') && ` · ${STATUS[comunicado.status]}`}
          </p>
          <h1>{comunicado.titulo}</h1>
          <p className={estilos.meta}>Por {comunicado.autor.nome}</p>
          <dl className={estilos.ficha}>
            <Dado rotulo="Evento">
              {formatarPeriodo(comunicado.inicioEvento, comunicado.fimEvento)}
            </Dado>
            {comunicado.local !== null && <Dado rotulo="Local">{comunicado.local}</Dado>}
            <Dado rotulo="Para">{comunicado.segmentos.map(rotuloDoSegmento).join('; ')}</Dado>
            {!aluno && (
              <Dado rotulo="Em exibição">
                {formatarPeriodo(comunicado.inicioExibicao, comunicado.fimExibicao)}
              </Dado>
            )}
          </dl>
          <div className={estilos.corpo}>
            <Markdown texto={comunicado.corpo} />
          </div>
          {comunicado.anexos.length > 0 && <Anexos anexos={comunicado.anexos} />}
          {aluno ? (
            <AcoesDoAluno comunicado={comunicado} />
          ) : (
            <AcoesDaGestao
              comunicado={comunicado}
              usuario={usuario}
              permissoes={permissoes}
              definir={definir}
              recarregar={recarregar}
            />
          )}
        </article>
      )}
    </>
  );
}

function Dado({ rotulo, children }: { rotulo: string; children: string }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Anexos({ anexos }: { anexos: Anexo[] }) {
  const { ocupado, erro, executar } = useAcao();

  async function abrir(anexo: Anexo): Promise<void> {
    const url = URL.createObjectURL(await baixar(`/uploads/${anexo.id}/arquivo`));
    const link = document.createElement('a');
    link.href = url;
    link.download = anexo.nomeArquivo;
    link.click();
    // O navegador ainda lê o blob depois do clique.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return (
    <section className={estilos.anexos}>
      <h2>Anexos</h2>
      <ul>
        {anexos.map((anexo) => (
          <li key={anexo.id}>
            <button type="button" disabled={ocupado} onClick={() => void executar(() => abrir(anexo))}>
              Baixar {anexo.nomeArquivo} ({Math.max(1, Math.round(anexo.tamanhoBytes / 1024))} KB)
            </button>
          </li>
        ))}
      </ul>
      {erro !== null && (
        <p role="alert" className={estilos.erro}>
          {erro}
        </p>
      )}
    </section>
  );
}
