'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import estilos from '../comunicados.module.css';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { api, ErroDaApi } from '@/lib/api';
import { formatarPeriodo } from '@/lib/formato';
import { acoesDaGestao, type AcaoDaGestao } from '@/lib/regras-comunicado';
import type { ComunicadoDetalhado, ConflitoPotencial, Permissoes, Usuario } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';

const ROTULOS: Record<AcaoDaGestao, string> = {
  publicar: 'Publicar',
  solicitar: 'Solicitar autorização',
  cancelarSolicitacao: 'Cancelar solicitação',
  despublicar: 'Despublicar',
  arquivar: 'Arquivar',
  duplicar: 'Duplicar',
  excluir: 'Excluir',
};

/** O que precisa de confirmação, com a consequência dita antes do clique. */
const CONSEQUENCIAS: Partial<Record<AcaoDaGestao, string>> = {
  publicar: 'Os alunos do público-alvo passam a ver este comunicado no período de exibição.',
  despublicar: 'O comunicado volta a rascunho e sai da agenda dos alunos.',
  arquivar:
    'O comunicado deixa de ser exibido. Se o evento ainda não aconteceu, ele é cancelado e quem o tem na agenda é avisado.',
  excluir: 'O comunicado deixa de aparecer para todos. Se estiver publicado, sai das agendas.',
};

interface Props {
  comunicado: ComunicadoDetalhado;
  usuario: Usuario;
  permissoes: Permissoes;
  definir: (comunicado: ComunicadoDetalhado) => void;
  recarregar: () => void;
}

export function AcoesDaGestao({ comunicado, usuario, permissoes, definir, recarregar }: Props) {
  const base = `/comunicados/${comunicado.id}`;
  const router = useRouter();
  const { ocupado, erro, executar, limparErro } = useAcao();
  const [confirmando, setConfirmando] = useState<AcaoDaGestao | null>(null);
  const [conflitos, setConflitos] = useState<ConflitoPotencial[]>([]);

  async function realizar(acao: AcaoDaGestao): Promise<void> {
    switch (acao) {
      case 'publicar':
        try {
          definir(
            await api<ComunicadoDetalhado>(`${base}/publicar`, {
              metodo: 'POST',
              corpo: { confirmarConflitos: conflitos.map((conflito) => conflito.comunicadoId) },
            }),
          );
        } catch (motivo) {
          if (!(motivo instanceof ErroDaApi && motivo.codigo === 'CONFLITO_DE_AGENDA')) throw motivo;
          // O 409 traz só os que ainda não foram aceitos: somam-se aos já vistos.
          const novos = (motivo.detalhes?.conflitos ?? []) as ConflitoPotencial[];
          setConflitos((vistos) => [...vistos, ...novos]);
          throw motivo;
        }
        return;
      case 'despublicar':
      case 'arquivar':
        definir(await api<ComunicadoDetalhado>(`${base}/${acao}`, { metodo: 'POST' }));
        return;
      case 'solicitar':
        await api(`${base}/autorizacao`, { metodo: 'POST' });
        recarregar();
        return;
      case 'cancelarSolicitacao':
        await api(`${base}/autorizacao`, { metodo: 'DELETE' });
        recarregar();
        return;
      case 'duplicar': {
        const copia = await api<ComunicadoDetalhado>(`${base}/duplicar`, { metodo: 'POST' });
        router.push(`/comunicados/${copia.id}`);
        return;
      }
      case 'excluir':
        await api(base, { metodo: 'DELETE' });
        router.replace('/comunicados');
    }
  }

  function fechar(): void {
    limparErro();
    setConfirmando(null);
    setConflitos([]);
  }

  return (
    <div className={estilos.acoes}>
      {acoesDaGestao(comunicado, usuario, permissoes).map((acao) => (
        <button
          key={acao}
          type="button"
          className={acao === 'publicar' || acao === 'solicitar' ? estilos.principal : undefined}
          disabled={ocupado}
          onClick={() => {
            limparErro();
            if (CONSEQUENCIAS[acao] === undefined) void executar(() => realizar(acao));
            else setConfirmando(acao);
          }}
        >
          {ROTULOS[acao]}
        </button>
      ))}
      {erro !== null && confirmando === null && (
        <p role="alert" className={estilos.erro}>
          {erro}
        </p>
      )}
      {confirmando !== null && (
        <Dialogo
          titulo={conflitos.length > 0 ? 'Há conflito de agenda' : `${ROTULOS[confirmando]}?`}
          confirmar={conflitos.length > 0 ? 'Publicar mesmo assim' : ROTULOS[confirmando]}
          ocupado={ocupado}
          erro={erro}
          aoFechar={fechar}
          aoConfirmar={() =>
            void executar(() => realizar(confirmando)).then((deu) => {
              if (deu) fechar();
            })
          }
        >
          {conflitos.length === 0 ? (
            <p>{CONSEQUENCIAS[confirmando]}</p>
          ) : (
            <ul>
              {conflitos.map((conflito) => (
                <li key={conflito.comunicadoId}>
                  <strong>{conflito.titulo}</strong>, de {conflito.autor.nome}
                  <br />
                  {formatarPeriodo(conflito.inicioEvento, conflito.fimEvento)} ·{' '}
                  {conflito.minutosSobrepostos} min em comum · {conflito.alunosAfetados}{' '}
                  {conflito.alunosAfetados === 1 ? 'aluno afetado' : 'alunos afetados'}
                </li>
              ))}
            </ul>
          )}
        </Dialogo>
      )}
    </div>
  );
}
