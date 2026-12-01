import Link from 'next/link';

import { Aviso } from '@/componentes/aviso/aviso';

export default function NaoEncontrada() {
  return (
    <Aviso titulo="Página não encontrada">
      <Link href="/">Voltar ao início</Link>
    </Aviso>
  );
}
