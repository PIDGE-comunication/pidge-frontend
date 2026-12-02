import Link from 'next/link';
import type { ReactNode } from 'react';

import estilos from './painel.module.css';
import { formatarPeriodo } from '@/lib/formato';
import { NIVEIS } from '@/lib/rotulos';
import type { Nivel } from '@/lib/tipos';

export function Numeros({ itens }: { itens: Array<[rotulo: string, valor: number]> }) {
  return (
    <dl className={estilos.numeros}>
      {itens.map(([rotulo, valor]) => (
        <div key={rotulo}>
          <dt>{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Secao({
  titulo,
  vazio,
  children,
}: {
  titulo: string;
  vazio: string;
  children: ReactNode[];
}) {
  return (
    <section className={estilos.secao}>
      <h2>{titulo}</h2>
      {children.length === 0 ? <p className={estilos.vazio}>{vazio}</p> : <ul>{children}</ul>}
    </section>
  );
}

interface ComunicadoDaLista {
  id: string;
  titulo: string;
  nivel: Nivel;
  inicioEvento: string | null;
  fimEvento: string | null;
  local: string | null;
}

export function LinhaDeComunicado({
  comunicado,
  detalhe,
  href = `/comunicados/${comunicado.id}`,
}: {
  comunicado: ComunicadoDaLista;
  detalhe?: string;
  /** Para onde o título leva. Por padrão, o comunicado. */
  href?: string;
}) {
  return (
    <li className={estilos.linha}>
      <span className={estilos.nivel} data-nivel={comunicado.nivel}>
        {NIVEIS[comunicado.nivel]}
        {detalhe !== undefined && ` · ${detalhe}`}
      </span>
      <Link href={href} className={estilos.titulo}>
        {comunicado.titulo}
      </Link>
      <span className={estilos.quando}>
        {formatarPeriodo(comunicado.inicioEvento, comunicado.fimEvento)}
        {comunicado.local !== null && ` · ${comunicado.local}`}
      </span>
    </li>
  );
}

export function Espera({ erro, recarregar }: { erro: string | null; recarregar: () => void }) {
  if (erro === null) return <p role="status">Carregando…</p>;
  return (
    <div role="alert">
      <p>{erro}</p>
      <button type="button" className={estilos.acao} onClick={recarregar}>
        Tentar de novo
      </button>
    </div>
  );
}
