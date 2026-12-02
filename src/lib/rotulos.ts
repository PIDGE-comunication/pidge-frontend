import type { Nivel, Segmento, Status } from './tipos';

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
