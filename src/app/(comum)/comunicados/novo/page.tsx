'use client';

import { useState } from 'react';

import { FormularioDeComunicado } from '@/componentes/formulario-de-comunicado/formulario-de-comunicado';
import { rascunhoVazio } from '@/lib/formulario-comunicado';
import { useSessao } from '@/lib/sessao';

export default function NovoComunicado() {
  const { estado } = useSessao();
  const [inicial] = useState(() => rascunhoVazio(new Date()));
  if (estado.fase !== 'dentro') return null;
  if (!estado.eu.permissoes.criarComunicado) {
    return <p role="alert">Seu perfil não cria comunicados.</p>;
  }
  return (
    <>
      <h1 className="text-4xl">Novo comunicado</h1>
      <FormularioDeComunicado inicial={inicial} />
    </>
  );
}
