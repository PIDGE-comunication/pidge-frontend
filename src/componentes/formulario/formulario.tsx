'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { InputHTMLAttributes, ReactNode } from 'react';

import estilos from './formulario.module.css';

export function PaginaDeAcesso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className={estilos.pagina}>
      <div className={estilos.marca}>
        <Image
          src="/brand/pidge-logo.png"
          alt="Pidge"
          width={2712}
          height={788}
          unoptimized
          priority
          className={estilos.logotipo}
        />
        <div className={estilos.fio} />
      </div>
      <h1 className={estilos.titulo}>{titulo}</h1>
      {children}
      <Link href="/" className={`${estilos.link} ${estilos.voltar}`}>
        ← Conheça o Pidge
      </Link>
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
