'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import estilos from './landing.module.css';

/**
 * Revela o conteúdo como uma folha que assenta sobre a pilha: entra girando
 * levemente no eixo X e sobe até a posição final.
 */
export function Revelar({
  children,
  atraso = 0,
}: {
  children: ReactNode;
  /** Em milissegundos, para escalonar elementos vizinhos. */
  atraso?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (elemento === null) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={estilos.revelar}
      data-visivel={visivel ? '' : undefined}
      style={{ transitionDelay: `${atraso}ms` }}
    >
      {children}
    </div>
  );
}
