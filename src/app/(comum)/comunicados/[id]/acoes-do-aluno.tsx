'use client';

import { useEffect, useState } from 'react';

import estilos from '../comunicados.module.css';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { api } from '@/lib/api';
import { acoesDoAluno, JUSTIFICATIVA_MINIMA } from '@/lib/regras-comunicado';
import type { ComunicadoDetalhado, ItemDaAgenda } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';

export function AcoesDoAluno({ comunicado }: { comunicado: ComunicadoDetalhado }) {
  const base = `/comunicados/${comunicado.id}`;
  const { ocupado, erro, executar, limparErro } = useAcao();
  const [item, setItem] = useState<ItemDaAgenda | null>(null);
  const [dispensando, setDispensando] = useState(false);
  const [justificativa, setJustificativa] = useState('');

  // Abrir é ler. A rota é idempotente e devolve a situação do aluno.
  async function ler(): Promise<void> {
    setItem(await api<ItemDaAgenda>(`${base}/leitura`, { metodo: 'POST' }));
  }
  useEffect(() => {
    void executar(ler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, executar]);

  function chamar(caminho: string, metodo: 'POST' | 'DELETE', corpo?: unknown): Promise<boolean> {
    return executar(async () => {
      await api(`${base}/${caminho}`, { metodo, corpo });
      await ler();
    });
  }

  if (item === null) {
    if (erro === null) return null;
    return (
      <div className={estilos.acoes}>
        <p role="alert" className={estilos.erro}>
          {erro}
        </p>
        <button type="button" disabled={ocupado} onClick={() => void executar(ler)}>
          Tentar de novo
        </button>
      </div>
    );
  }

  const acoes = acoesDoAluno(comunicado, item, new Date());
  const dispensado = item.status === 'DISPENSADO';
  let situacao: string | null = null;
  if (dispensado) situacao = `Você pediu dispensa: ${item.justificativa ?? ''}`;
  else if (item.marcadoEm !== null || item.automatico) situacao = 'Está na sua agenda.';
  if (acoes.length === 0 && situacao === null) return null;

  return (
    <div className={estilos.acoes}>
      {situacao !== null && (
        <p role="status" className={estilos.situacao}>
          {situacao}
        </p>
      )}
      {acoes.includes('marcar') && (
        <button
          type="button"
          className={estilos.principal}
          disabled={ocupado}
          onClick={() => void chamar('agenda', 'POST')}
        >
          Marcar na agenda
        </button>
      )}
      {acoes.includes('desmarcar') && (
        <button type="button" disabled={ocupado} onClick={() => void chamar('agenda', 'DELETE')}>
          Tirar da agenda
        </button>
      )}
      {acoes.includes('cancelarDispensa') && (
        <button
          type="button"
          className={estilos.principal}
          disabled={ocupado}
          onClick={() => void chamar('dispensa', 'DELETE')}
        >
          Cancelar dispensa
        </button>
      )}
      {acoes.includes('dispensar') && (
        <button
          type="button"
          disabled={ocupado}
          onClick={() => {
            limparErro();
            setJustificativa(item.justificativa ?? '');
            setDispensando(true);
          }}
        >
          {dispensado ? 'Trocar justificativa' : 'Pedir dispensa'}
        </button>
      )}
      {erro !== null && !dispensando && (
        <p role="alert" className={estilos.erro}>
          {erro}
        </p>
      )}
      {dispensando && (
        <Dialogo
          titulo="Por que você não vai participar?"
          confirmar="Enviar justificativa"
          ocupado={ocupado}
          erro={erro}
          aoFechar={() => {
            limparErro();
            setDispensando(false);
          }}
          aoConfirmar={() =>
            void chamar('dispensa', 'POST', { justificativa: justificativa.trim() }).then((deu) => {
              if (deu) setDispensando(false);
            })
          }
        >
          <label>
            Justificativa (ao menos {JUSTIFICATIVA_MINIMA} caracteres)
            <textarea
              required
              value={justificativa}
              onChange={(evento) => setJustificativa(evento.target.value)}
            />
          </label>
        </Dialogo>
      )}
    </div>
  );
}
