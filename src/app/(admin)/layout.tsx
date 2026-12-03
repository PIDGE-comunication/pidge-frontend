import type { ReactNode } from 'react';

import { Guarda } from '@/componentes/guarda/guarda';
import { Moldura } from '@/componentes/moldura/moldura';

/** Administração da escola: contas, cursos, anos letivos e auditoria (§7). */
export default function LayoutDoSuperAdmin({ children }: { children: ReactNode }) {
  return (
    <Guarda papeis={['SUPER_ADMIN']}>
      <Moldura>{children}</Moldura>
    </Guarda>
  );
}
