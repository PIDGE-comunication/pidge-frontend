import Image from 'next/image';

import { Barra } from './barra';
import { Caderno, type Folha } from './caderno';
import { Capa } from './capa';
import {
  CONFLITO,
  CRONOGRAMA,
  ENTREGAS,
  FORA_DO_ESCOPO,
  PROJETO,
  PUBLICO_ALVO,
  RECURSOS,
  RESULTADOS,
  SINTOMAS,
  TOTAL_TURMAS,
} from './conteudo';
import { DataDaEdicao } from './data-da-edicao';
import estilos from './landing.module.css';
import { Revelar } from './revelar';
import { Turmas } from './turmas';

const doisDigitos = (numero: number) => String(numero).padStart(2, '0');

function CabecalhoDaSecao({
  numero,
  editoria,
  titulo,
  resumo,
}: {
  numero: string;
  editoria: string;
  titulo: string;
  resumo?: string;
}) {
  return (
    <header className="mb-9">
      <hr className="rule-thick" />
      <div className="flex items-center justify-between gap-4 py-2">
        <span className="kicker kicker-accent">{editoria}</span>
        <span className="kicker tabular-nums">Caderno {numero}</span>
      </div>
      <hr className="rule" />
      <h2 className="headline mt-6 text-[clamp(2rem,4.6vw,3.4rem)]">{titulo}</h2>
      {resumo !== undefined && (
        <p className="mt-4 max-w-2xl border-l-2 border-accent pl-4 text-lg text-ink-2">{resumo}</p>
      )}
    </header>
  );
}

const FOLHAS: Folha[] = [
  {
    kicker: 'Escopo',
    titulo: 'O que entra na primeira versão',
    conteudo: (
      <ol className="pauta">
        {ENTREGAS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    ),
  },
  {
    kicker: 'Escopo',
    titulo: 'O que fica para depois',
    conteudo: (
      <ul className="marcadores marcadores-x text-ink-3">
        {FORA_DO_ESCOPO.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    ),
  },
  {
    kicker: 'Leitores',
    titulo: 'Quem usa a plataforma',
    conteudo: (
      <dl className="grid gap-4 sm:grid-cols-2">
        {PUBLICO_ALVO.map((publico) => (
          <div key={publico.perfil} className="border-t-2 border-ink pt-3">
            <dt className="font-display text-lg font-black">{publico.perfil}</dt>
            <dd className="mt-1 text-sm text-ink-3">{publico.texto}</dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    kicker: 'Resultados',
    titulo: 'O que muda na escola',
    conteudo: (
      <ul className="marcadores">
        {RESULTADOS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    ),
  },
];

function DiagramaDeConflito() {
  return (
    <div className="news-box p-5">
      <div className="flex items-baseline justify-between gap-4">
        <span className="kicker">Turma DS2M</span>
        <span className="font-display text-sm font-bold text-accent-deep">
          Sobreposição detectada
        </span>
      </div>

      <hr className="rule-thin my-4" />

      <div className="space-y-3">
        <div className={estilos.trilho}>
          <div className={`${estilos.barraDoEvento} ${estilos.prova}`}>
            <span className="truncate text-xs font-bold">Prova bimestral</span>
          </div>
        </div>
        <div className={estilos.trilho}>
          <div className={`${estilos.barraDoEvento} ${estilos.palestra}`} data-destaque="">
            <span className="truncate text-xs font-bold">Palestra do grêmio</span>
          </div>
        </div>
        <div className="relative h-8">
          <div className={estilos.sobreposicao}>
            <span className="text-[0.65rem] font-bold tracking-widest uppercase">Conflito</span>
          </div>
        </div>
      </div>

      <hr className="rule-thin my-4" />

      <p className="font-mono text-sm text-accent-deep">{CONFLITO.formula}</p>
      <p className="byline mt-1.5 text-sm">{CONFLITO.formulaNota}</p>
    </div>
  );
}

/** A página pública do Pidge, na raiz do site. */
export function Landing() {
  return (
    <div className={`${estilos.landing} flex min-h-dvh flex-col`}>
      <Barra />

      <main className="flex-1">
        <Capa />

        <section id="problema" className="border-y border-ink bg-paper-2 px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="01"
                editoria="O Problema"
                titulo="Recados que se perdem no caminho"
                resumo="A comunicação formal da escola circula hoje por canais informais — e o que não é registrado, se perde."
              />
            </Revelar>
            <Revelar atraso={80}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SINTOMAS.map((sintoma, indice) => (
                  <article key={sintoma.titulo} className="news-box p-5">
                    <span className="font-display text-3xl font-black text-accent-deep">
                      {doisDigitos(indice + 1)}
                    </span>
                    <h3 className="font-display mt-2 text-xl font-bold">{sintoma.titulo}</h3>
                    <p className="mt-1.5 text-sm text-ink-3">{sintoma.texto}</p>
                  </article>
                ))}
              </div>
            </Revelar>
          </div>
        </section>

        <section id="solucao" className="px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="02"
                editoria="A Solução"
                titulo="Uma praça única para toda a escola"
                resumo="Um lugar só, com o aviso certo chegando a quem precisa."
              />
            </Revelar>
            <Revelar atraso={80}>
              <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {RECURSOS.map((recurso) => (
                  <article key={recurso.titulo} className="border-t-2 border-ink pt-4">
                    <h3 className="font-display text-xl font-black">{recurso.titulo}</h3>
                    <p className="mt-1.5 text-ink-3">{recurso.texto}</p>
                  </article>
                ))}
              </div>
            </Revelar>
          </div>
        </section>

        <section id="turmas" className="border-y border-ink bg-paper-2 px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="03"
                editoria="Turmas"
                titulo={`${TOTAL_TURMAS} turmas, um aviso para cada uma`}
                resumo="Escolha um curso para ver os códigos que o sistema gera."
              />
            </Revelar>
            <Revelar atraso={80}>
              <div className="max-w-3xl">
                <Turmas />
              </div>
            </Revelar>
          </div>
        </section>

        <section id="conflitos" className="px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="04"
                editoria="Módulo em destaque"
                titulo="Dois avisos, o mesmo horário, a mesma turma"
                resumo={CONFLITO.resumo}
              />
            </Revelar>
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
              <Revelar atraso={80}>
                <DiagramaDeConflito />
              </Revelar>
              <Revelar atraso={160}>
                <ol className="grid gap-6">
                  {CONFLITO.passos.map((passo, indice) => (
                    <li key={passo.titulo} className="flex gap-4">
                      <span className="font-display text-3xl leading-none font-black text-accent-deep">
                        {doisDigitos(indice + 1)}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-black">{passo.titulo}</h3>
                        <p className="mt-1 text-ink-3">{passo.texto}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className={`mt-8 p-4 ${estilos.alertaAmbar}`}>
                  <p className="text-sm font-bold">
                    <span aria-hidden="true">⚠</span> Conflito de horário detectado
                  </p>
                  <p className="mt-1 text-sm text-ink-2">
                    Este comunicado se sobrepõe a outro da turma DS2M. Revise as datas — a
                    publicação não é bloqueada.
                  </p>
                </div>
              </Revelar>
            </div>
          </div>
        </section>

        <section id="caderno" className="border-y border-ink bg-paper-2 px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="05"
                editoria="Caderno"
                titulo="Folheie o escopo"
                resumo="O que entra, o que fica de fora e quem usa — uma folha de cada vez."
              />
            </Revelar>
            <Revelar atraso={80}>
              <Caderno folhas={FOLHAS} />
            </Revelar>
          </div>
        </section>

        <section id="cronograma" className="px-5 py-16 lg:px-8">
          <div className="mx-auto max-w-[1240px]">
            <Revelar>
              <CabecalhoDaSecao
                numero="06"
                editoria="Planejamento"
                titulo="Dez semanas até a versão candidata"
              />
            </Revelar>
            <Revelar atraso={80}>
              <div className="max-w-3xl overflow-x-auto">
                <table className="news-table">
                  <tbody>
                    {CRONOGRAMA.map((linha) => (
                      <tr key={linha.etapa}>
                        <td className="font-display text-lg font-black text-accent-deep">
                          {doisDigitos(linha.etapa)}
                        </td>
                        <td>{linha.atividade}</td>
                        <td className="smallcaps whitespace-nowrap text-ink-3">{linha.periodo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Revelar>
          </div>
        </section>
      </main>

      <footer className="border-t-4 border-ink px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-4">
              <div className="halftone">
                <Image
                  src="/brand/pidge-mark.png"
                  alt=""
                  width={1149}
                  height={790}
                  unoptimized
                  className="h-12 w-auto"
                />
              </div>
              <div>
                <p className="font-display text-2xl leading-none font-black">{PROJETO.sigla}</p>
                <p className="mt-1 text-sm text-ink-3">{PROJETO.nome}</p>
              </div>
            </div>

            <div className="text-sm">
              <span className="kicker">Desenvolvedores</span>
              <p className="font-display mt-1.5 text-lg font-bold">
                {PROJETO.desenvolvedores.join(' · ')}
              </p>
            </div>

            <div className="text-sm">
              <span className="kicker">Edição</span>
              <p className="mt-1.5">
                {PROJETO.documento} — Versão {PROJETO.versao}
              </p>
              <DataDaEdicao />
            </div>
          </div>

          <hr className="rule my-7" />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="byline text-sm">Publicação interna de projeto acadêmico.</p>
            <a href="#topo" className="nav-link">
              Voltar à capa ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
