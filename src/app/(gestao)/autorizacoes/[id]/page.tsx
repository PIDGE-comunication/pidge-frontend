'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import estilos from '../autorizacoes.module.css';
import { ConteudoDoComunicado } from '@/componentes/comunicado/comunicado';
import { ListaDeConflitos } from '@/componentes/conflitos/conflitos';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { Espera } from '@/componentes/painel/painel';
import { api, ErroDaApi } from '@/lib/api';
import { formatarPeriodo } from '@/lib/formato';
import { STATUS_DA_SOLICITACAO } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type { SolicitacaoDetalhada } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

type Decisao = 'aprovar' | 'recusar';

export default function RevisaoDoPedido() {
  const { id } = useParams<{ id: string }>();
  return <Revisao key={id} id={id} />;
}

function Revisao({ id }: { id: string }) {
  const { estado } = useSessao();
  const { dados: pedido, erro, recarregar } = useConsulta<SolicitacaoDetalhada>(
    `/autorizacoes/${encodeURIComponent(id)}`,
  );
  const { ocupado, erro: erroDaAcao, executar, limparErro } = useAcao();
  const [decidindo, setDecidindo] = useState<Decisao | null>(null);
  const [texto, setTexto] = useState('');
  const [faltaParecer, setFaltaParecer] = useState(false);

  if (estado.fase !== 'dentro') return null;
  const revisor = estado.eu.permissoes.aprovarAutorizacao;

  function fechar(): void {
    limparErro();
    setDecidindo(null);
    setFaltaParecer(false);
  }

  function decidir(decisao: Decisao): void {
    const parecer = texto.trim();
    if (decisao === 'recusar' && parecer === '') {
      setFaltaParecer(true);
      return;
    }
    void executar(async () => {
      try {
        await api(`/autorizacoes/${id}/${decisao}`, {
          metodo: 'POST',
          corpo: decisao === 'aprovar' ? (parecer === '' ? {} : { observacao: parecer }) : { parecer },
        });
      } catch (motivo) {
        // Outra pessoa decidiu, ou o grêmio cancelou, enquanto esta tela estava aberta.
        if (motivo instanceof ErroDaApi && motivo.codigo === 'TRANSICAO_INVALIDA') recarregar();
        throw motivo;
      }
      fechar();
      setTexto('');
      recarregar();
    });
  }

  return (
    <>
      <Link href="/autorizacoes" className={estilos.voltar}>
        Fila de autorizações
      </Link>
      {pedido === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <>
          <section className={estilos.pedidoAberto} aria-labelledby="titulo-pedido">
            <h1 id="titulo-pedido" className={estilos.rotuloDoPedido}>
              Pedido de autorização · {STATUS_DA_SOLICITACAO[pedido.status]}
            </h1>
            <p>
              Pedido por <strong>{pedido.solicitante.nome}</strong>,{' '}
              {formatarPeriodo(pedido.solicitadoEm, null)}.
            </p>
            {pedido.revisor !== null && pedido.revisadoEm !== null && (
              <p>
                Revisado por <strong>{pedido.revisor.nome}</strong>, {formatarPeriodo(pedido.revisadoEm, null)}.
              </p>
            )}
            {pedido.parecer !== null && (
              <blockquote className={estilos.parecer}>{pedido.parecer}</blockquote>
            )}
          </section>

          {pedido.status === 'PENDENTE' && pedido.preview !== null && (
            <section className={estilos.conflitos} aria-live="polite">
              {pedido.conflitos.length === 0 ? (
                <p>Nenhum conflito de agenda se for publicado agora.</p>
              ) : (
                <>
                  <h2>Se for publicado agora, choca com:</h2>
                  <ListaDeConflitos conflitos={pedido.conflitos} />
                  <p className={estilos.detalhe}>
                    O grêmio vai precisar confirmar esses conflitos ao publicar.
                  </p>
                </>
              )}
            </section>
          )}

          {pedido.preview === null ? (
            <p className={estilos.vazio}>O comunicado foi excluído.</p>
          ) : (
            <article className={estilos.previa}>
              <ConteudoDoComunicado comunicado={pedido.preview} paraAluno={false} />
            </article>
          )}

          {revisor && pedido.status === 'PENDENTE' && pedido.preview !== null && (
            <div className={estilos.acoes}>
              <button
                type="button"
                className={estilos.principal}
                disabled={ocupado}
                onClick={() => {
                  limparErro();
                  setDecidindo('aprovar');
                }}
              >
                Aprovar
              </button>
              <button
                type="button"
                disabled={ocupado}
                onClick={() => {
                  limparErro();
                  setDecidindo('recusar');
                }}
              >
                Recusar
              </button>
              {erroDaAcao !== null && decidindo === null && (
                <p role="alert" className={estilos.erro}>
                  {erroDaAcao}
                </p>
              )}
            </div>
          )}

          {decidindo !== null && (
            <Dialogo
              titulo={decidindo === 'aprovar' ? 'Aprovar o comunicado?' : 'Recusar o comunicado?'}
              confirmar={decidindo === 'aprovar' ? 'Aprovar' : 'Recusar'}
              ocupado={ocupado}
              erro={erroDaAcao}
              aoFechar={fechar}
              aoConfirmar={() => decidir(decidindo)}
            >
              <p>
                {decidindo === 'aprovar'
                  ? 'O grêmio é avisado e pode publicar. Se editar o comunicado depois, precisa pedir de novo.'
                  : 'O grêmio é avisado com o seu parecer e pode corrigir e pedir de novo.'}
              </p>
              <label className={estilos.campo}>
                {decidindo === 'aprovar' ? 'Observação para o grêmio (opcional)' : 'O que precisa mudar'}
                <textarea
                  value={texto}
                  maxLength={1000}
                  aria-invalid={faltaParecer}
                  aria-describedby={faltaParecer ? 'falta-parecer' : undefined}
                  onChange={(evento) => {
                    setTexto(evento.target.value);
                    setFaltaParecer(false);
                  }}
                />
              </label>
              {faltaParecer && (
                <p id="falta-parecer" className={estilos.erro}>
                  Escreva o parecer: é ele que diz ao grêmio o que corrigir.
                </p>
              )}
            </Dialogo>
          )}
        </>
      )}
    </>
  );
}
