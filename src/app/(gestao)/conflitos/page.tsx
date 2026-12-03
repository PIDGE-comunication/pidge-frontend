'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import estilos from './conflitos.module.css';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { Abas, comParametros, lerPagina, lista, Paginacao } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { api } from '@/lib/api';
import { formatarMomento, formatarPeriodo } from '@/lib/formato';
import { avisarQueMudou } from '@/lib/notificacoes';
import { NIVEIS, rotuloDoSegmento, STATUS, STATUS_DO_CONFLITO } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type { Conflito, Pagina, StatusDoConflito } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function Conflitos() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Tela />
    </Suspense>
  );
}

function lerStatus(texto: string | null): StatusDoConflito {
  return texto === 'RESOLVIDO' || texto === 'CONVIVENCIA_AUTORIZADA' ? texto : 'PENDENTE';
}

/**
 * Não há "resolver" (§5.7): o conflito some quando um dos comunicados muda de
 * horário ou de público, ou sai do ar. O Super Admin pode autorizar os dois a
 * conviverem.
 */
function Tela() {
  const params = useSearchParams();
  const status = lerStatus(params.get('status'));
  const page = lerPagina(params.get('page'));
  const aberto = params.get('conflito');
  const url = (extra: Record<string, string | number | undefined>) =>
    comParametros('/conflitos', {
      status: status === 'PENDENTE' ? undefined : status,
      ...extra,
    });

  const { dados, erro, recarregar } = useConsulta<Pagina<Conflito>>(
    `/conflitos?status=${status}&page=${page}&ordem=desc`,
  );

  return (
    <>
      <h1 className="text-4xl">Conflitos de agenda</h1>
      <p className={lista.explicacao}>
        Dois comunicados com público em comum e eventos no mesmo horário. O conflito se resolve
        sozinho quando um deles muda de horário ou de público, ou deixa de ser publicado.
      </p>
      {aberto !== null && (
        <ConflitoAberto key={aberto} id={aberto} fechar={url({ page })} aoMudar={recarregar} />
      )}
      <Abas
        rotulo="Situação"
        abas={(Object.keys(STATUS_DO_CONFLITO) as StatusDoConflito[]).map((s) => ({
          href: comParametros('/conflitos', { status: s === 'PENDENTE' ? undefined : s }),
          texto: STATUS_DO_CONFLITO[s],
          atual: s === status,
        }))}
      />
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Nenhum conflito aqui.</p>
      ) : (
        <>
          <ul>
            {dados.dados.map((conflito) => (
              <li key={conflito.id} className={lista.item} aria-current={conflito.id === aberto}>
                <span className={lista.linhaFina}>
                  Detectado em {formatarMomento(conflito.detectadoEm)} ·{' '}
                  {conflito.minutosSobrepostos} min em comum · {alunos(conflito.alunosAfetados)}
                </span>
                <Link href={url({ page, conflito: conflito.id })} className={lista.titulo}>
                  {conflito.comunicadoA.titulo} × {conflito.comunicadoB.titulo}
                </Link>
                <span className={lista.detalhe}>
                  {formatarPeriodo(conflito.comunicadoA.inicioEvento, conflito.comunicadoA.fimEvento)}
                </span>
              </li>
            ))}
          </ul>
          <Paginacao
            page={page}
            totalPaginas={dados.meta.totalPaginas}
            href={(n) => url({ page: n === 1 ? undefined : n })}
          />
        </>
      )}
    </>
  );
}

const TITULO: Record<StatusDoConflito, string> = {
  PENDENTE: 'Conflito pendente',
  RESOLVIDO: 'Conflito resolvido',
  CONVIVENCIA_AUTORIZADA: 'Convivência autorizada',
};

function alunos(n: number): string {
  return n === 1 ? '1 aluno afetado' : `${n} alunos afetados`;
}

function ConflitoAberto({ id, fechar, aoMudar }: { id: string; fechar: string; aoMudar: () => void }) {
  const { estado } = useSessao();
  const { dados: conflito, erro, recarregar, definir } = useConsulta<Conflito>(
    `/conflitos/${encodeURIComponent(id)}`,
  );
  const acao = useAcao();
  const [ciente, setCiente] = useState(false);
  const [autorizando, setAutorizando] = useState(false);
  const [observacao, setObservacao] = useState('');

  if (estado.fase !== 'dentro') return null;
  if (conflito === null) {
    return (
      <section className={lista.quadro} aria-label="Conflito aberto">
        <Espera erro={erro} recarregar={recarregar} />
        <Link href={fechar} className={lista.link}>
          Fechar
        </Link>
      </section>
    );
  }

  const { usuario, permissoes } = estado.eu;
  const envolvido = [conflito.comunicadoA.autor.id, conflito.comunicadoB.autor.id].includes(usuario.id);
  const podeAutorizar = permissoes.autorizarConvivencia && conflito.status === 'PENDENTE';

  return (
    <section className={lista.quadro} aria-labelledby="conflito-aberto">
      <h2 id="conflito-aberto">{TITULO[conflito.status]}</h2>
      <p>
        {conflito.minutosSobrepostos} min em comum · {alunos(conflito.alunosAfetados)} · detectado em{' '}
        {formatarMomento(conflito.detectadoEm)}
      </p>
      <div className={estilos.lado}>
        <Lado rotulo="Já publicado" comunicado={conflito.comunicadoA} />
        <Lado rotulo="Publicado ou editado por cima" comunicado={conflito.comunicadoB} />
      </div>
      {conflito.resolvidoPor !== null && conflito.resolvidoEm !== null && (
        <p>
          {conflito.status === 'CONVIVENCIA_AUTORIZADA' ? 'Autorizado' : 'Resolvido'} por{' '}
          {conflito.resolvidoPor.nome} em {formatarMomento(conflito.resolvidoEm)}.
        </p>
      )}
      {conflito.observacao !== null && <p className={estilos.observacao}>{conflito.observacao}</p>}
      <div className={lista.acoes}>
        {envolvido && (
          <button
            type="button"
            disabled={acao.ocupado || ciente}
            onClick={() =>
              void acao.executar(async () => {
                await api(`/conflitos/${conflito.id}/ciente`, { metodo: 'POST' });
                setCiente(true);
                avisarQueMudou();
              })
            }
          >
            {ciente ? 'Avisos marcados como lidos' : 'Estou ciente'}
          </button>
        )}
        {podeAutorizar && (
          <button
            type="button"
            className={lista.principal}
            disabled={acao.ocupado}
            onClick={() => {
              acao.limparErro();
              setAutorizando(true);
            }}
          >
            Autorizar convivência
          </button>
        )}
        <Link href={fechar} className={lista.link}>
          Fechar
        </Link>
        {acao.erro !== null && !autorizando && (
          <p role="alert" className={lista.erro}>
            {acao.erro}
          </p>
        )}
      </div>
      {autorizando && (
        <Dialogo
          titulo="Autorizar os dois eventos ao mesmo tempo?"
          confirmar="Autorizar"
          ocupado={acao.ocupado}
          erro={acao.erro}
          aoFechar={() => {
            acao.limparErro();
            setAutorizando(false);
          }}
          aoConfirmar={() =>
            void acao
              .executar(async () => {
                definir(
                  await api<Conflito>(`/conflitos/${conflito.id}/autorizar-convivencia`, {
                    metodo: 'POST',
                    corpo: { observacao: observacao.trim() },
                  }),
                );
                aoMudar();
              })
              .then((deu) => {
                if (deu) setAutorizando(false);
              })
          }
        >
          <p>
            O conflito sai dos pendentes e continua autorizado mesmo que um dos comunicados seja
            editado depois.
          </p>
          <label className={lista.campo}>
            <span>Por que podem conviver?</span>
            <textarea
              required
              maxLength={1000}
              value={observacao}
              onChange={(evento) => setObservacao(evento.target.value)}
            />
          </label>
        </Dialogo>
      )}
    </section>
  );
}

function Lado({ rotulo, comunicado }: { rotulo: string; comunicado: Conflito['comunicadoA'] }) {
  return (
    <div className={estilos.comunicado}>
      <span className={lista.linhaFina} data-destaque={comunicado.nivel === 'OBRIGATORIO' || undefined}>
        {rotulo} · {NIVEIS[comunicado.nivel]} · {STATUS[comunicado.status]}
      </span>
      <Link href={`/comunicados/${comunicado.id}`} className={lista.titulo}>
        {comunicado.titulo}
      </Link>
      <span>de {comunicado.autor.nome}</span>
      <span>
        {formatarPeriodo(comunicado.inicioEvento, comunicado.fimEvento)}
        {comunicado.local !== null && ` · ${comunicado.local}`}
      </span>
      <span className={lista.detalhe}>
        Para {comunicado.segmentos.map(rotuloDoSegmento).join('; ')}
      </span>
    </div>
  );
}
