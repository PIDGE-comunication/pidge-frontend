'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import estilos from './landing.module.css';

export interface Folha {
  kicker: string;
  titulo: string;
  conteudo: ReactNode;
}

const DURACAO = 950;

const doisDigitos = (numero: number) => String(numero).padStart(2, '0');

/**
 * Caderno folheável: as folhas giram no eixo Y sobre a lombada à esquerda,
 * com um sombreado que corre pelo papel durante o giro. Folheia por botões,
 * setas do teclado e arraste.
 */
export function Caderno({ folhas }: { folhas: Folha[] }) {
  const total = folhas.length;
  const [atual, setAtual] = useState(0);
  const [girando, setGirando] = useState<number | null>(null);
  const relogio = useRef<number | null>(null);
  const inicioDoArraste = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (relogio.current !== null) window.clearTimeout(relogio.current);
    },
    [],
  );

  const folhear = useCallback(
    (direcao: 1 | -1) => {
      const proxima = atual + direcao;
      if (proxima < 0 || proxima >= total) return;
      // Gira a folha atual, ao avançar, ou a de destino, ao voltar.
      setGirando(direcao === 1 ? atual : proxima);
      setAtual(proxima);
      if (relogio.current !== null) window.clearTimeout(relogio.current);
      relogio.current = window.setTimeout(() => setGirando(null), DURACAO);
    },
    [atual, total],
  );

  function aoTeclar(evento: React.KeyboardEvent): void {
    if (evento.key === 'ArrowRight' || evento.key === 'PageDown') {
      evento.preventDefault();
      folhear(1);
    } else if (evento.key === 'ArrowLeft' || evento.key === 'PageUp') {
      evento.preventDefault();
      folhear(-1);
    }
  }

  function aoSoltar(evento: React.PointerEvent): void {
    if (inicioDoArraste.current === null) return;
    const delta = evento.clientX - inicioDoArraste.current;
    inicioDoArraste.current = null;
    if (Math.abs(delta) >= 60) folhear(delta < 0 ? 1 : -1);
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={aoTeclar}
      role="group"
      aria-roledescription="caderno folheável"
      aria-label="Caderno do PIDGE"
    >
      <div
        className={`${estilos.palco} h-[34rem] sm:h-[30rem]`}
        onPointerDown={(evento) => {
          inicioDoArraste.current = evento.clientX;
        }}
        onPointerUp={aoSoltar}
      >
        {folhas.map((folha, indice) => {
          const virada = indice < atual;
          const camada = girando === indice ? 999 : virada ? 100 + indice : 100 - indice;
          return (
            <div
              key={folha.titulo}
              className={estilos.folha}
              data-virada={virada ? '' : undefined}
              style={{ zIndex: camada }}
            >
              <div className={`${estilos.face} ${estilos.frente}`}>
                <div
                  className="h-full overflow-y-auto px-6 py-7 sm:px-10 sm:py-9"
                  aria-hidden={indice !== atual}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="kicker kicker-accent">{folha.kicker}</span>
                    <span className="kicker tabular-nums">Folha {doisDigitos(indice + 1)}</span>
                  </div>
                  <hr className="rule mt-3 mb-4" />
                  <h3 className="headline mb-4 text-2xl sm:text-3xl">{folha.titulo}</h3>
                  <div className="text-[0.95rem] leading-relaxed text-ink-2">{folha.conteudo}</div>
                </div>
                <div className={estilos.sombra} />
              </div>

              <div className={`${estilos.face} ${estilos.verso}`}>
                <div className="flex h-full items-center justify-center">
                  <span
                    className={`font-display font-black tracking-tight text-ink uppercase ${estilos.marcaDagua}`}
                  >
                    PIDGE
                  </span>
                </div>
                <div className={estilos.sombra} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-round"
            onClick={() => folhear(-1)}
            disabled={atual === 0}
            aria-label="Folha anterior"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className="btn-round"
            onClick={() => folhear(1)}
            disabled={atual === total - 1}
            aria-label="Próxima folha"
          >
            <span aria-hidden="true">→</span>
          </button>
          <span className="kicker ml-2 tabular-nums">
            {doisDigitos(atual + 1)} / {doisDigitos(total)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {folhas.map((folha, indice) => (
            <button
              key={folha.titulo}
              type="button"
              onClick={() => indice !== atual && folhear(indice > atual ? 1 : -1)}
              aria-label={`Ir para a folha ${indice + 1}: ${folha.titulo}`}
              aria-current={indice === atual}
              className={estilos.marcador}
            />
          ))}
        </div>
      </div>

      <p className="byline mt-3 text-sm">
        Arraste a folha, use as setas do teclado ou os botões para folhear o caderno.
      </p>
    </div>
  );
}
