import type {
  MatriculaDoAluno,
  Nivel,
  Papel,
  Segmento,
  Status,
  StatusDaSolicitacao,
  StatusDoConflito,
  StatusDoParticipante,
} from './tipos';

export const NIVEIS: Record<Nivel, string> = {
  OBRIGATORIO: 'Obrigatório',
  OPCIONAL: 'Opcional',
  INFORMATIVO: 'Informativo',
};

export const STATUS: Record<Status, string> = {
  RASCUNHO: 'Rascunho',
  AGUARDANDO_AUTORIZACAO: 'Aguardando autorização',
  AUTORIZADO: 'Autorizado',
  REJEITADO: 'Recusado',
  PUBLICADO: 'Publicado',
  ARQUIVADO: 'Arquivado',
};

export const SERIES = { PRIMEIRO: '1º ano', SEGUNDO: '2º ano', TERCEIRO: '3º ano' } as const;
export const TURNOS = { MANHA: 'manhã', TARDE: 'tarde', NOITE: 'noite', INTEGRAL: 'integral' } as const;

/** Campo nulo significa "todos" (§2.2 da especificação). */
export function rotuloDoSegmento(segmento: Pick<Segmento, 'curso' | 'serie' | 'turno'>): string {
  const partes = [
    segmento.curso?.nome,
    segmento.serie === null ? undefined : SERIES[segmento.serie],
    segmento.turno === null ? undefined : TURNOS[segmento.turno],
  ].filter((parte) => parte !== undefined);
  return partes.length === 0 ? 'Toda a escola' : partes.join(', ');
}

export const STATUS_DA_SOLICITACAO: Record<StatusDaSolicitacao, string> = {
  PENDENTE: 'Aguardando revisão',
  APROVADA: 'Aprovada',
  RECUSADA: 'Recusada',
  // Pelo grêmio ou porque o comunicado foi excluído: a API não diz qual.
  CANCELADA: 'Cancelada',
};

export const STATUS_DO_CONFLITO: Record<StatusDoConflito, string> = {
  PENDENTE: 'Pendentes',
  RESOLVIDO: 'Resolvidos',
  CONVIVENCIA_AUTORIZADA: 'Convivência autorizada',
};

export const STATUS_DO_PARTICIPANTE: Record<StatusDoParticipante, string> = {
  CONFIRMADO: 'Confirmado',
  DISPENSADO: 'Dispensado',
  NAO_MARCADO: 'Não marcou',
};

/** Para os `<select>`: "manhã" vira "Manhã". */
export const TURNOS_MAIUSCULOS = Object.fromEntries(
  Object.entries(TURNOS).map(([chave, texto]) => [chave, texto.charAt(0).toUpperCase() + texto.slice(1)]),
) as Record<keyof typeof TURNOS, string>;

export const PAPEIS: Record<Papel, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Administração',
  GREMIO: 'Grêmio',
  ALUNO: 'Aluno',
};

/** "DS1M", no formato que a escola usa (§5.9.1). */
export function codigoDaTurma(matricula: Pick<MatriculaDoAluno, 'curso' | 'serie' | 'turno'>): string {
  const serie = { PRIMEIRO: '1', SEGUNDO: '2', TERCEIRO: '3' }[matricula.serie];
  const turno = { MANHA: 'M', TARDE: 'T', NOITE: 'N', INTEGRAL: 'I' }[matricula.turno];
  return `${matricula.curso.sigla}${serie}${turno}`;
}

export const ACOES_DE_AUDITORIA = {
  LOGIN_FALHOU: 'Login recusado',
  USUARIO_CRIADO: 'Conta criada',
  USUARIO_ATUALIZADO: 'Conta alterada',
  USUARIO_CREDENCIAIS_ALTERADAS: 'Matrícula ou e-mail alterado',
  USUARIO_SENHA_RESETADA: 'Senha provisória gerada',
  USUARIO_STATUS_ALTERADO: 'Conta ativada ou desativada',
  USUARIO_EXCLUIDO: 'Conta excluída',
  USUARIOS_IMPORTADOS: 'Planilha importada',
  COMUNICADO_PUBLICADO: 'Comunicado publicado',
  COMUNICADO_EDITADO: 'Publicado editado',
  COMUNICADO_DESPUBLICADO: 'Comunicado despublicado',
  COMUNICADO_ARQUIVADO: 'Comunicado arquivado',
  COMUNICADO_EXCLUIDO: 'Comunicado excluído',
  PARTICIPANTES_EXPORTADOS: 'Lista de participantes baixada',
  DISPENSA_REGISTRADA: 'Dispensa pedida',
  DISPENSA_CANCELADA: 'Dispensa cancelada',
  CONFLITO_REGISTRADO: 'Conflito registrado',
  CONFLITO_CONVIVENCIA_AUTORIZADA: 'Convivência autorizada',
  AUTORIZACAO_SOLICITADA: 'Autorização pedida',
  AUTORIZACAO_CANCELADA: 'Pedido de autorização cancelado',
  AUTORIZACAO_APROVADA: 'Autorização aprovada',
  AUTORIZACAO_RECUSADA: 'Autorização recusada',
} as const;

export const ENTIDADES_DE_AUDITORIA = {
  Usuario: 'Conta',
  ImportacaoDeUsuarios: 'Importação',
  Comunicado: 'Comunicado',
  ItemAgenda: 'Agenda do aluno',
  Conflito: 'Conflito',
  SolicitacaoAutorizacao: 'Pedido de autorização',
} as const;
