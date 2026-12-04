import type { Metadata } from 'next';

import { Landing } from '@/componentes/landing/landing';

export const metadata: Metadata = {
  title: { absolute: 'Pidge — Plataforma Integrada de Divulgação e Gestão Escolar' },
  description:
    'O Pidge centraliza a comunicação institucional da escola: comunicados segmentados por curso, turno e turma, agenda integrada e detecção automática de conflitos de horário.',
  openGraph: {
    title: 'Pidge — Plataforma Integrada de Divulgação e Gestão Escolar',
    description:
      'Uma única praça para toda a comunicação da escola. Comunicados segmentados, agenda integrada e alerta automático de conflitos de horário.',
    locale: 'pt_BR',
    type: 'website',
  },
};

/** A raiz é a landing page. Quem já entrou encontra nela o caminho de volta ao app. */
export default function Inicio() {
  return <Landing />;
}
