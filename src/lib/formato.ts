const FUSO = 'America/Sao_Paulo';

const dia = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});
const hora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** A API manda UTC; a tela mostra o horário da escola, e não o do aparelho. */
export function formatarPeriodo(inicio: string | null, fim: string | null): string {
  if (inicio === null) return 'Sem evento';
  const a = new Date(inicio);
  if (fim === null) return `${dia.format(a)}, ${hora.format(a)}`;
  const b = new Date(fim);
  return dia.format(a) === dia.format(b)
    ? `${dia.format(a)}, ${hora.format(a)} às ${hora.format(b)}`
    : `${dia.format(a)}, ${hora.format(a)} até ${dia.format(b)}, ${hora.format(b)}`;
}

export function formatarHora(instante: string): string {
  return hora.format(new Date(instante));
}

const data = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  dateStyle: 'short',
  timeStyle: 'short',
});

/** Data e hora curtas, para registros: "03/12/2026, 19:05". */
export function formatarMomento(instante: string | null): string {
  return instante === null ? '—' : data.format(new Date(instante));
}
