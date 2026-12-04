'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import lista from '@/componentes/lista/lista.module.css';
import { FormularioDeComunicado } from '@/componentes/formulario-de-comunicado/formulario-de-comunicado';
import { Espera } from '@/componentes/painel/painel';
import { rascunhoDe } from '@/lib/formulario-comunicado';
import { acoesDaGestao } from '@/lib/regras-comunicado';
import { useSessao } from '@/lib/sessao';
import type { ComunicadoDetalhado } from '@/lib/tipos';
import { useConsulta } from '@/lib/use-consulta';

export default function EditarComunicado() {
  const { id } = useParams<{ id: string }>();
  const { estado } = useSessao();
  const { dados, erro, recarregar } = useConsulta<ComunicadoDetalhado>(`/comunicados/${encodeURIComponent(id)}`);
  if (estado.fase !== 'dentro') return null;
  if (dados === null) return <Espera erro={erro} recarregar={recarregar} />;

  const { usuario, permissoes } = estado.eu;
  if (!acoesDaGestao(dados, usuario, permissoes).includes('editar')) {
    return (
      <>
        <p role="alert">Você não pode editar este comunicado agora.</p>
        <Link href={`/comunicados/${dados.id}`} className={lista.link}>
          Voltar ao comunicado
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-4xl">Editar comunicado</h1>
      {/* Outra versão do comunicado recomeça o formulário. */}
      <FormularioDeComunicado
        key={dados.atualizadoEm}
        inicial={rascunhoDe(dados)}
        comunicado={{ id: dados.id, status: dados.status }}
      />
    </>
  );
}
