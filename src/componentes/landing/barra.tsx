'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

import { BotaoDeAcesso } from './botao-de-acesso';
import { NAV, PROJETO } from './conteudo';
import estilos from './landing.module.css';

export function Barra() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 140);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  return (
    <header className={estilos.barra} data-rolou={rolou ? '' : undefined}>
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-3 lg:px-8">
        <a href="#topo" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/brand/pidge-mark.png"
            alt=""
            width={1149}
            height={790}
            className="h-6 w-auto"
            unoptimized
            priority
          />
          <span className={`font-display text-xl font-black tracking-tight ${estilos.sigla}`}>
            {PROJETO.sigla}
          </span>
        </a>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Seções">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn-outline xl:hidden"
            onClick={() => setAberto((valor) => !valor)}
            aria-expanded={aberto}
            aria-controls="menu-movel"
          >
            {aberto ? 'Fechar' : 'Índice'}
          </button>
          <BotaoDeAcesso variante="tinta" />
        </div>
      </div>

      {aberto && (
        <nav
          id="menu-movel"
          className="border-t border-ink bg-paper-2 px-5 py-4 xl:hidden"
          aria-label="Seções"
        >
          <ul className="grid gap-3">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="nav-link" onClick={() => setAberto(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
