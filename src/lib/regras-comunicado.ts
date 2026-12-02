import type { ComunicadoDetalhado, ItemDaAgenda, Permissoes, Status, Usuario } from './tipos';

export type AcaoDaGestao =
  | 'editar'
  | 'publicar'
  | 'solicitar'
  | 'cancelarSolicitacao'
  | 'despublicar'
  | 'arquivar'
  | 'duplicar'
  | 'excluir';

/**
 * Que botões mostrar. Espelha a máquina de estados (§6.1) e a matriz (§7) para
 * não oferecer o que vai falhar; quem decide de verdade é a API.
 */
export function acoesDaGestao(
  comunicado: { status: Status; autor: { id: string } },
  usuario: Pick<Usuario, 'id' | 'papel'>,
  permissoes: Pick<
    Permissoes,
    'publicarDireto' | 'solicitarAutorizacao' | 'editarComunicadoDeTerceiro' | 'criarComunicado'
  >,
): AcaoDaGestao[] {
  if (!permissoes.criarComunicado) return [];
  const dono = comunicado.autor.id === usuario.id || permissoes.editarComunicadoDeTerceiro;
  const { status } = comunicado;
  const acoes: AcaoDaGestao[] = [];
  if (dono && EDITAVEIS.includes(status)) acoes.push('editar');

  // A API não diz o papel do autor nem quem solicitou: rascunho que não é do
  // grêmio e pedido de outra pessoa ela recusa, com mensagem própria.
  if (permissoes.solicitarAutorizacao) {
    if (status === 'RASCUNHO') acoes.push('solicitar');
    if (status === 'AGUARDANDO_AUTORIZACAO') acoes.push('cancelarSolicitacao');
  }
  if (dono) {
    if (status === 'AUTORIZADO' || (status === 'RASCUNHO' && permissoes.publicarDireto)) {
      acoes.push('publicar');
    }
    if (status === 'PUBLICADO') acoes.push('despublicar', 'arquivar');
  }
  acoes.push('duplicar');
  if (dono) acoes.push('excluir');
  return acoes;
}

/** Em AUTORIZADO, editar devolve a rascunho e invalida a autorização (§5.6). */
export const EDITAVEIS: Status[] = ['RASCUNHO', 'REJEITADO', 'PUBLICADO', 'AUTORIZADO'];

export type AcaoDoAluno = 'marcar' | 'desmarcar' | 'dispensar' | 'cancelarDispensa';

/** `item` é o que `POST /leitura` devolve: diz se está na agenda e se foi dispensado. */
export function acoesDoAluno(
  comunicado: Pick<
    ComunicadoDetalhado,
    'status' | 'nivel' | 'inicioExibicao' | 'fimExibicao' | 'inicioEvento'
  >,
  item: Pick<ItemDaAgenda, 'status' | 'marcadoEm'>,
  agora: Date,
): AcaoDoAluno[] {
  const emExibicao =
    comunicado.status === 'PUBLICADO' &&
    agora >= new Date(comunicado.inicioExibicao) &&
    agora <= new Date(comunicado.fimExibicao);
  if (!emExibicao) return [];

  if (comunicado.nivel === 'OBRIGATORIO') {
    // Dispensar de novo troca a justificativa (§5.8.2).
    return item.status === 'DISPENSADO' ? ['cancelarDispensa', 'dispensar'] : ['dispensar'];
  }
  if (comunicado.nivel === 'OPCIONAL' && comunicado.inicioEvento !== null) {
    return [item.marcadoEm === null ? 'marcar' : 'desmarcar'];
  }
  return [];
}

export const JUSTIFICATIVA_MINIMA = 10;
