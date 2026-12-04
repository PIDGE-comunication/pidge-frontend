import type { Metadata } from 'next';
import { Playfair_Display } from 'next/font/google';
import type { ReactNode } from 'react';

import './globals.css';
import { ProvedorDeSessao } from '@/lib/sessao';

const titulo = Playfair_Display({ subsets: ['latin'], variable: '--titulo', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Pidge', template: '%s · Pidge' },
  description: 'Comunicados e agenda da escola.',
};

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={titulo.variable}>
      <body>
        <ProvedorDeSessao>{children}</ProvedorDeSessao>
      </body>
    </html>
  );
}
