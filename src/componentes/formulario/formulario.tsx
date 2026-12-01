'use client';

import type { InputHTMLAttributes, ReactNode } from 'react';

import estilos from './formulario.module.css';

export function PaginaDeAcesso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className={estilos.pagina}>
      <p className={estilos.marca}>Pidge</p>
      <h1 className={estilos.titulo}>{titulo}</h1>
      {children}
    </main>
  );
}

interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  rotulo: string;
  erros?: string[];
}

export function Campo({ id, rotulo, erros = [], ...resto }: CampoProps) {
  const idDoErro = `${id}-erro`;
  const invalido = erros.length > 0;
  return (
    <div className={estilos.campo}>
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        name={id}
        aria-invalid={invalido}
        aria-describedby={invalido ? idDoErro : undefined}
        {...resto}
      />
      {invalido && (
        <p id={idDoErro} className={estilos.erro}>
          {erros.join(' ')}
        </p>
      )}
    </div>
  );
}

export function ErroGeral({ mensagem }: { mensagem: string | null }) {
  return (
    <p role="alert" className={estilos.erro}>
      {mensagem}
    </p>
  );
}

export function BotaoPrincipal({ ocupado, children }: { ocupado: boolean; children: ReactNode }) {
  return (
    <button type="submit" className={estilos.botao} disabled={ocupado}>
      {ocupado ? 'Aguarde…' : children}
    </button>
  );
}
