'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

import estilos from './dialogo.module.css';

interface Props {
  titulo: string;
  confirmar: string;
  ocupado: boolean;
  erro: string | null;
  aoConfirmar: () => void;
  aoFechar: () => void;
  children?: ReactNode;
}

/** `<dialog>` nativo: prende o foco, fecha no Esc e devolve o foco ao botão. */
export function Dialogo({ titulo, confirmar, ocupado, erro, aoConfirmar, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idDoTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo !== null && !dialogo.open) dialogo.showModal();
    return () => dialogo?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={estilos.dialogo}
      aria-labelledby={idDoTitulo}
      onCancel={(evento) => {
        // O React decide quando fechar; com escrita em andamento, espera.
        evento.preventDefault();
        if (!ocupado) aoFechar();
      }}
    >
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          // Na árvore do React o submit sobe até um formulário de fora.
          evento.stopPropagation();
          aoConfirmar();
        }}
      >
        <h2 id={idDoTitulo}>{titulo}</h2>
        {children}
        {erro !== null && (
          <p role="alert" className={estilos.erro}>
            {erro}
          </p>
        )}
        <div className={estilos.botoes}>
          <button type="button" onClick={aoFechar} disabled={ocupado}>
            Voltar
          </button>
          <button type="submit" className={estilos.principal} disabled={ocupado}>
            {ocupado ? 'Aguarde…' : confirmar}
          </button>
        </div>
      </form>
    </dialog>
  );
}
