'use client';

import estilos from './comunicado.module.css';
import { Markdown } from '@/componentes/markdown/markdown';
import { baixar } from '@/lib/api';
import { formatarPeriodo } from '@/lib/formato';
import { tamanhoLegivel } from '@/lib/formulario-comunicado';
import { NIVEIS, rotuloDoSegmento, STATUS } from '@/lib/rotulos';
import type { Anexo, ComunicadoDetalhado } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';

/**
 * O comunicado como o aluno o lê. O detalhe e a revisão do Super Admin usam o
 * mesmo, para que quem aprova veja exatamente o que vai ser publicado.
 */
export function ConteudoDoComunicado({
  comunicado,
  paraAluno,
}: {
  comunicado: ComunicadoDetalhado;
  paraAluno: boolean;
}) {
  return (
    <>
      <p className={estilos.nivel} data-nivel={comunicado.nivel}>
        {NIVEIS[comunicado.nivel]}
        {(!paraAluno || comunicado.status === 'ARQUIVADO') && ` · ${STATUS[comunicado.status]}`}
      </p>
      <h1 className={estilos.titulo}>{comunicado.titulo}</h1>
      <p className={estilos.meta}>Por {comunicado.autor.nome}</p>
      <dl className={estilos.ficha}>
        <Dado rotulo="Evento">{formatarPeriodo(comunicado.inicioEvento, comunicado.fimEvento)}</Dado>
        {comunicado.local !== null && <Dado rotulo="Local">{comunicado.local}</Dado>}
        <Dado rotulo="Para">{comunicado.segmentos.map(rotuloDoSegmento).join('; ')}</Dado>
        {!paraAluno && (
          <Dado rotulo="Em exibição">
            {formatarPeriodo(comunicado.inicioExibicao, comunicado.fimExibicao)}
          </Dado>
        )}
      </dl>
      <div className={estilos.corpo}>
        <Markdown texto={comunicado.corpo} />
      </div>
      {comunicado.anexos.length > 0 && <Anexos anexos={comunicado.anexos} />}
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
        {[...anexos]
          .sort((a, b) => a.ordem - b.ordem)
          .map((anexo) => (
            <li key={anexo.id}>
              <button type="button" disabled={ocupado} onClick={() => void executar(() => abrir(anexo))}>
                Baixar {anexo.nomeArquivo} ({tamanhoLegivel(anexo.tamanhoBytes)})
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
