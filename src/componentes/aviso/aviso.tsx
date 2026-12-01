import type { ReactNode } from 'react';

import estilos from './aviso.module.css';

export function Aviso({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <main className={estilos.aviso}>
      <h1>{titulo}</h1>
      {children}
    </main>
  );
}
