import Image from 'next/image';

import { BotaoDeAcesso } from './botao-de-acesso';
import { INDICADORES, PROJETO } from './conteudo';
import { DataDaEdicao } from './data-da-edicao';

export function Capa() {
  return (
    <section id="topo" className="px-5 pt-8 pb-14 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        {/* Faixa de expediente */}
        <hr className="rule-thick" />
        <div className="flex flex-wrap items-center justify-between gap-3 py-2">
          <span className="kicker">
            Edição nº {PROJETO.versao} · {PROJETO.edicao}
          </span>
          <DataDaEdicao />
          <span className="kicker">Distribuição interna</span>
        </div>
        <hr className="rule" />

        <div className="flex justify-center py-8 sm:py-10">
          <Image
            src="/brand/pidge-logo.png"
            alt={`${PROJETO.sigla} — ${PROJETO.nome}`}
            width={2712}
            height={788}
            unoptimized
            priority
            className="h-auto w-full max-w-[520px] sm:max-w-[640px]"
          />
        </div>

        <hr className="rule-double" />
        <p className="smallcaps py-2.5 text-center text-sm text-ink-2 sm:text-base">
          {PROJETO.nome}
        </p>
        <hr className="rule" />

        <div className="grid gap-8 pt-10 lg:grid-cols-[1fr_18rem] lg:gap-12">
          <div>
            <h1 className="headline text-[clamp(2.5rem,7vw,4.75rem)]">{PROJETO.manchete}</h1>
            <p className="mt-5 border-l-2 border-accent pl-4 text-lg text-ink-2 sm:text-xl">
              {PROJETO.linhaFina}
            </p>
            <p className="byline mt-4 text-sm">Por {PROJETO.desenvolvedores.join(' e ')}</p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <BotaoDeAcesso variante="tinta" />
              <a href="#solucao" className="btn-outline">
                Conhecer o projeto
              </a>
            </div>
          </div>

          <aside className="lg:border-l lg:border-ink lg:pl-8">
            <div className="flex items-start justify-between gap-4">
              <span className="stamp">Versão {PROJETO.versao}</span>
              <div className="halftone shrink-0">
                <Image
                  src="/brand/pidge-mark.png"
                  alt=""
                  width={1149}
                  height={790}
                  unoptimized
                  className="h-14 w-auto"
                />
              </div>
            </div>

            <hr className="rule my-5" />

            <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
              {INDICADORES.map((item) => (
                <div key={item.rotulo} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1.5 text-sm text-ink-3">{item.rotulo}</dt>
                  <dd className="font-display text-4xl leading-none font-black text-accent-deep">
                    {item.valor}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
