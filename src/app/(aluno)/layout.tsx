import type { ReactNode } from 'react';

import { Guarda } from '@/componentes/guarda/guarda';
import { Moldura } from '@/componentes/moldura/moldura';

export default function LayoutDoAluno({ children }: { children: ReactNode }) {
  return (
    <Guarda papeis={['ALUNO']}>
      <Moldura>{children}</Moldura>
    </Guarda>
  );
}
