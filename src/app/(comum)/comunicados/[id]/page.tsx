'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import estilos from '../comunicados.module.css';
import { AcoesDaGestao } from './acoes-da-gestao';
import { AcoesDoAluno } from './acoes-do-aluno';
import { ConteudoDoComunicado } from '@/componentes/comunicado/comunicado';
import { Espera } from '@/componentes/painel/painel';
import { useSessao } from '@/lib/sessao';
import type { ComunicadoDetalhado } from '@/lib/tipos';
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
          <ConteudoDoComunicado comunicado={comunicado} paraAluno={aluno} />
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
          {!aluno && ['PUBLICADO', 'ARQUIVADO'].includes(comunicado.status) && (
            <Link href={`/comunicados/${comunicado.id}/participantes`} className={estilos.voltar}>
              Ver quem leu e participou
            </Link>
          )}
        </article>
      )}
    </>
  );
}
