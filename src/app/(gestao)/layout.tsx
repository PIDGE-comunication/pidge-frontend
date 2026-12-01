import type { ReactNode } from 'react';

import { Guarda } from '@/componentes/guarda/guarda';
import { Moldura } from '@/componentes/moldura/moldura';

/** Super Admin entra aqui também: o /painel é a mesma URL para os três papéis. */
export default function LayoutDaGestao({ children }: { children: ReactNode }) {
  return (
    <Guarda papeis={['ADMIN', 'GREMIO', 'SUPER_ADMIN']}>
      <Moldura>{children}</Moldura>
    </Guarda>
  );
}
