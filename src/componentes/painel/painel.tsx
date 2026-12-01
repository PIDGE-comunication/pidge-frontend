import type { ReactNode } from 'react';

import estilos from './painel.module.css';
import { formatarPeriodo } from '@/lib/formato';
import type { Nivel } from '@/lib/tipos';

const ROTULO_DO_NIVEL: Record<Nivel, string> = {
  OBRIGATORIO: 'Obrigatório',
  OPCIONAL: 'Opcional',
  INFORMATIVO: 'Informativo',
};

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
  titulo: string;
  nivel: Nivel;
  inicioEvento: string | null;
  fimEvento: string | null;
  local: string | null;
}

export function LinhaDeComunicado({ comunicado }: { comunicado: ComunicadoDaLista }) {
  return (
    <li className={estilos.linha}>
      <span className={estilos.nivel} data-nivel={comunicado.nivel}>
        {ROTULO_DO_NIVEL[comunicado.nivel]}
      </span>
      <strong>{comunicado.titulo}</strong>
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
