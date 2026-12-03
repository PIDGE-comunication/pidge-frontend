'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import estilos from './agenda.module.css';
import { Espera } from '@/componentes/painel/painel';
import {
  DIAS_DA_SEMANA,
  deslocar,
  diaNaEscola,
  diasDoEvento,
  lerDia,
  periodo,
  rotuloDoDia,
  tituloDoPeriodo,
  VISOES,
  type Visao,
} from '@/lib/agenda';
import { salvar } from '@/lib/api';
import { formatarHora, formatarPeriodo } from '@/lib/formato';
import { NIVEIS } from '@/lib/rotulos';
import type { ItemDaAgenda } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function Agenda() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Calendario />
    </Suspense>
  );
}

interface Estado {
  visao: Visao;
  dia: string;
  dispensados: boolean;
}

function url({ visao, dia, dispensados }: Estado, hoje: string): string {
  const params = new URLSearchParams();
  if (visao !== 'mes') params.set('visao', visao);
  if (visao !== 'lista' && dia !== hoje) params.set('dia', dia);
  if (dispensados) params.set('dispensados', '1');
  const texto = params.toString();
  return texto === '' ? '/agenda' : `/agenda?${texto}`;
}

function Calendario() {
  const params = useSearchParams();
  const hoje = diaNaEscola(new Date());
  const pedida = params.get('visao');
  const visao: Visao = pedida === 'semana' || pedida === 'lista' ? pedida : 'mes';
  const estado: Estado = {
    visao,
    dia: lerDia(params.get('dia')) ?? hoje,
    dispensados: params.get('dispensados') === '1',
  };

  const consulta = new URLSearchParams();
  const recorte = visao === 'lista' ? null : periodo(visao, estado.dia);
  if (recorte !== null) {
    consulta.set('de', recorte.de);
    consulta.set('ate', recorte.ate);
  }
  consulta.set('visao', visao);
  if (estado.dispensados) consulta.set('incluirDispensados', 'true');
  const { dados, erro, recarregar } = useConsulta<ItemDaAgenda[]>(`/agenda?${consulta.toString()}`);

  return (
    <>
      <div className={estilos.cabecalho}>
        <h1 className="text-4xl">Agenda</h1>
        <Exportar />
      </div>
      <nav className={estilos.abas} aria-label="Visão">
        {(Object.keys(VISOES) as Visao[]).map((v) => (
          <Link
            key={v}
            href={url({ ...estado, visao: v }, hoje)}
            aria-current={v === visao ? 'page' : undefined}
          >
            {VISOES[v]}
          </Link>
        ))}
      </nav>
      <div className={estilos.controles}>
        {visao !== 'lista' && (
          <nav className={estilos.navegacao} aria-label="Período">
            <Link href={url({ ...estado, dia: deslocar(visao, estado.dia, -1) }, hoje)}>
              Anterior
            </Link>
            <Link href={url({ ...estado, dia: hoje }, hoje)}>Hoje</Link>
            <Link href={url({ ...estado, dia: deslocar(visao, estado.dia, 1) }, hoje)}>Próximo</Link>
            <h2 aria-live="polite">{tituloDoPeriodo(visao, estado.dia)}</h2>
          </nav>
        )}
        <Link
          className={estilos.alternar}
          href={url({ ...estado, dispensados: !estado.dispensados }, hoje)}
        >
          {estado.dispensados ? 'Esconder dispensados' : 'Mostrar dispensados'}
        </Link>
      </div>
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : recorte === null ? (
        <Lista itens={dados} hoje={hoje} />
      ) : (
        <Grade
          dias={recorte.dias}
          itens={dados}
          hoje={hoje}
          mes={visao === 'mes' ? estado.dia.slice(0, 7) : null}
        />
      )}
    </>
  );
}

function Exportar() {
  const { ocupado, erro, executar } = useAcao();
  return (
    <div className={estilos.exportar}>
      <button
        type="button"
        disabled={ocupado}
        onClick={() => void executar(() => salvar('/agenda/exportar.ics', 'agenda-pidge.ics'))}
      >
        {ocupado ? 'Aguarde…' : 'Baixar para o calendário (.ics)'}
      </button>
      {erro !== null && (
        <p role="alert" className={estilos.erro}>
          {erro}
        </p>
      )}
    </div>
  );
}

/** Os itens de cada dia; o evento de vários dias aparece em todos eles. */
function porDia(itens: ItemDaAgenda[]): Map<string, ItemDaAgenda[]> {
  const mapa = new Map<string, ItemDaAgenda[]>();
  for (const item of itens) {
    const { inicioEvento, fimEvento } = item.comunicado;
    if (inicioEvento === null) continue;
    for (const dia of diasDoEvento(inicioEvento, fimEvento)) {
      mapa.set(dia, [...(mapa.get(dia) ?? []), item]);
    }
  }
  return mapa;
}

function Grade({
  dias,
  itens,
  hoje,
  mes,
}: {
  dias: string[];
  itens: ItemDaAgenda[];
  hoje: string;
  /** `AAAA-MM` na visão de mês: os dias de fora aparecem apagados. */
  mes: string | null;
}) {
  const mapa = porDia(itens);
  const semEvento = itens.filter((item) => item.comunicado.inicioEvento === null);
  return (
    <>
      <ol className={estilos.grade} data-visao={mes === null ? 'semana' : 'mes'}>
        {DIAS_DA_SEMANA.map((nome) => (
          <li key={nome} className={estilos.nomeDoDia} aria-hidden="true">
            {nome}
          </li>
        ))}
        {dias.map((dia) => {
          const doDia = mapa.get(dia) ?? [];
          return (
            <li
              key={dia}
              className={estilos.dia}
              data-hoje={dia === hoje || undefined}
              data-fora={(mes !== null && !dia.startsWith(mes)) || undefined}
              data-vazio={doDia.length === 0 || undefined}
            >
              <h3 className={estilos.data}>
                <span aria-hidden="true">{Number(dia.slice(8))}</span>
                <span className="sr-only">{rotuloDoDia(dia)}</span>
                <span className={estilos.dataLonga} aria-hidden="true">
                  {rotuloDoDia(dia)}
                </span>
              </h3>
              {doDia.length > 0 && (
                <ul>
                  {doDia.map((item) => (
                    <li key={item.id}>
                      <Evento item={item} compacto />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {mapa.size === 0 && semEvento.length === 0 && (
        <p className={estilos.vazio}>Nada na agenda neste período.</p>
      )}
      {semEvento.length > 0 && <SemData itens={semEvento} />}
    </>
  );
}

function Lista({ itens, hoje }: { itens: ItemDaAgenda[]; hoje: string }) {
  const agora = new Date().toISOString();
  const comData = itens.filter((item) => item.comunicado.inicioEvento !== null);
  // Em andamento conta como próximo, como em /agenda/proximos (§5.8.2).
  const terminou = (item: ItemDaAgenda) =>
    (item.comunicado.fimEvento ?? item.comunicado.inicioEvento ?? '') < agora;
  const proximos = comData.filter((item) => !terminou(item));
  const passados = comData.filter(terminou).reverse();
  const semEvento = itens.filter((item) => item.comunicado.inicioEvento === null);

  if (itens.length === 0) return <p className={estilos.vazio}>Sua agenda está vazia.</p>;
  return (
    <>
      <SecaoDaLista titulo="Próximos" itens={proximos} hoje={hoje} vazio="Nada por vir." />
      {semEvento.length > 0 && <SemData itens={semEvento} />}
      {passados.length > 0 && (
        <SecaoDaLista titulo="Já aconteceram" itens={passados} hoje={hoje} vazio="" />
      )}
    </>
  );
}

function SecaoDaLista({
  titulo,
  itens,
  hoje,
  vazio,
}: {
  titulo: string;
  itens: ItemDaAgenda[];
  hoje: string;
  vazio: string;
}) {
  return (
    <section className={estilos.secao}>
      <h2>{titulo}</h2>
      {itens.length === 0 ? (
        <p className={estilos.vazio}>{vazio}</p>
      ) : (
        <ul>
          {itens.map((item) => (
            <li key={item.id} className={estilos.linha}>
              {item.comunicado.inicioEvento !== null &&
                diaNaEscola(new Date(item.comunicado.inicioEvento)) === hoje && (
                  <span className={estilos.hoje}>Hoje</span>
                )}
              <Evento item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SemData({ itens }: { itens: ItemDaAgenda[] }) {
  return (
    <section className={estilos.secao}>
      <h2>Sem data marcada</h2>
      <ul>
        {itens.map((item) => (
          <li key={item.id} className={estilos.linha}>
            <Evento item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Evento({ item, compacto = false }: { item: ItemDaAgenda; compacto?: boolean }) {
  const { comunicado } = item;
  const marcas = [
    NIVEIS[comunicado.nivel],
    item.status === 'DISPENSADO' ? 'dispensado' : null,
    comunicado.eventoCancelado ? 'cancelado' : null,
  ].filter((marca) => marca !== null);
  return (
    <div
      className={estilos.evento}
      data-nivel={comunicado.nivel}
      data-riscado={item.status === 'DISPENSADO' || comunicado.eventoCancelado || undefined}
    >
      <span className={estilos.marcas}>{marcas.join(' · ')}</span>
      <Link href={`/comunicados/${comunicado.id}`} className={estilos.titulo}>
        {comunicado.titulo}
      </Link>
      {!compacto && (
        <span className={estilos.quando}>
          {formatarPeriodo(comunicado.inicioEvento, comunicado.fimEvento)}
          {comunicado.local !== null && ` · ${comunicado.local}`}
        </span>
      )}
      {compacto && comunicado.inicioEvento !== null && (
        <span className={estilos.quando}>
          {formatarHora(comunicado.inicioEvento)}
        </span>
      )}
    </div>
  );
}
