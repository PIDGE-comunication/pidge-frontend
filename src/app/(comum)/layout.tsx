import type { ReactNode } from 'react';

import { Guarda } from '@/componentes/guarda/guarda';
import { Moldura } from '@/componentes/moldura/moldura';

/** Páginas que todos os papéis abrem; cada uma decide o que mostrar a quem. */
export default function LayoutComum({ children }: { children: ReactNode }) {
  return (
    <Guarda papeis={['ALUNO', 'ADMIN', 'GREMIO', 'SUPER_ADMIN']}>
      <Moldura>{children}</Moldura>
    </Guarda>
  );
}
