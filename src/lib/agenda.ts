/**
 * Calendário da agenda do aluno. A API só recorta por `de`/`ate` (§5.8.2):
 * montar mês e semana é do front, sempre no fuso da escola. Um dia é uma
 * string `AAAA-MM-DD`; a conta de dias é feita em UTC para não depender do
 * fuso do aparelho.
 */
export const FUSO = 'America/Sao_Paulo';

export type Visao = 'mes' | 'semana' | 'lista';
export const VISOES: Record<Visao, string> = { mes: 'Mês', semana: 'Semana', lista: 'Lista' };

const partesDoDia = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const deslocamento = new Intl.DateTimeFormat('en-US', {
  timeZone: FUSO,
  timeZoneName: 'longOffset',
});

/** O dia, no calendário da escola, em que cai um instante. */
export function diaNaEscola(instante: Date): string {
  return partesDoDia.format(instante);
}

const FORMATO_DO_DIA = /^\d{4}-\d{2}-\d{2}$/;

function emUtc(dia: string): Date {
  return new Date(`${dia}T00:00:00Z`);
}

/** `AAAA-MM-DD` que existe no calendário, ou null: 30 de fevereiro não passa. */
export function lerDia(texto: string | null): string | null {
  if (texto === null || !FORMATO_DO_DIA.test(texto)) return null;
  const data = emUtc(texto);
  return !Number.isNaN(data.getTime()) && paraDia(data) === texto ? texto : null;
}

function paraDia(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function somarDias(dia: string, n: number): string {
  const data = emUtc(dia);
  data.setUTCDate(data.getUTCDate() + n);
  return paraDia(data);
}

/** 0 é domingo. */
export function diaDaSemana(dia: string): number {
  return emUtc(dia).getUTCDay();
}

/** O instante em que o dia começa na escola, em ISO UTC. */
export function inicioDoDia(dia: string): string {
  // Ao meio-dia UTC já é o mesmo dia na escola, qualquer que seja o horário de verão.
  const meioDia = new Date(`${dia}T12:00:00Z`);
  const nome = deslocamento.formatToParts(meioDia).find((p) => p.type === 'timeZoneName')?.value;
  // "GMT-03:00"; no deslocamento zero o Intl escreve só "GMT".
  const partes = /GMT([+-])(\d{2}):(\d{2})/.exec(nome ?? '');
  const minutos =
    partes === null ? 0 : (Number(partes[2]) * 60 + Number(partes[3])) * (partes[1] === '-' ? -1 : 1);
  return new Date(emUtc(dia).getTime() - minutos * 60_000).toISOString();
}

/** Os dias que a tela mostra e o recorte que se pede à API. */
export function periodo(visao: Exclude<Visao, 'lista'>, dia: string): { dias: string[]; de: string; ate: string } {
  let primeiro: string;
  let ultimo: string;
  if (visao === 'semana') {
    primeiro = somarDias(dia, -diaDaSemana(dia));
    ultimo = somarDias(primeiro, 6);
  } else {
    // A grade do mês vai do domingo antes do dia 1 ao sábado depois do último.
    const inicioDoMes = primeiroDoMes(dia);
    const fimDoMes = somarDias(somarMeses(dia, 1), -1);
    primeiro = somarDias(inicioDoMes, -diaDaSemana(inicioDoMes));
    ultimo = somarDias(fimDoMes, 6 - diaDaSemana(fimDoMes));
  }
  const dias: string[] = [];
  for (let d = primeiro; d <= ultimo; d = somarDias(d, 1)) dias.push(d);
  return { dias, de: inicioDoDia(primeiro), ate: inicioDoDia(somarDias(ultimo, 1)) };
}

function primeiroDoMes(dia: string): string {
  return `${dia.slice(0, 8)}01`;
}

/** Sempre cai no dia 1: 31 de janeiro mais um mês não vira março. */
export function somarMeses(dia: string, n: number): string {
  const data = emUtc(primeiroDoMes(dia));
  data.setUTCMonth(data.getUTCMonth() + n);
  return paraDia(data);
}

/** O dia de referência da página anterior ou da seguinte. */
export function deslocar(visao: Exclude<Visao, 'lista'>, dia: string, n: number): string {
  return visao === 'mes' ? somarMeses(dia, n) : somarDias(dia, 7 * n);
}

/**
 * Os dias da escola em que um evento acontece. O fim é exclusivo: o que
 * termina à meia-noite não ocupa o dia seguinte.
 */
export function diasDoEvento(inicio: string, fim: string | null): string[] {
  const primeiro = diaNaEscola(new Date(inicio));
  const ultimo =
    fim === null || fim <= inicio ? primeiro : diaNaEscola(new Date(new Date(fim).getTime() - 1));
  const dias: string[] = [];
  for (let d = primeiro; d <= ultimo; d = somarDias(d, 1)) dias.push(d);
  return dias;
}

const nomeDoMes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const nomeDoDia = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const curto = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: 'numeric', month: 'short' });

/** Só a primeira letra: "terça-feira, 8 de dezembro" vira "Terça-feira, 8 de dezembro". */
function maiuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function tituloDoPeriodo(visao: Exclude<Visao, 'lista'>, dia: string): string {
  if (visao === 'mes') return maiuscula(nomeDoMes.format(emUtc(dia)));
  const domingo = somarDias(dia, -diaDaSemana(dia));
  return `${curto.format(emUtc(domingo))} a ${curto.format(emUtc(somarDias(domingo, 6)))}`;
}

export function rotuloDoDia(dia: string): string {
  return maiuscula(nomeDoDia.format(emUtc(dia)));
}

export const DIAS_DA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
