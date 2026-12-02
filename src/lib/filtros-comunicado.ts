import { NIVEIS, STATUS } from './rotulos';

/** O que a URL pode pedir à API. Valor desconhecido é ignorado, não vira 400. */
export interface Filtros {
  busca: string;
  nivel: string;
  status: string;
  meus: boolean;
  page: number;
}

export function lerFiltros(params: URLSearchParams, gestao: boolean): Filtros {
  const entre = (nome: string, validos: object): string => {
    const valor = params.get(nome) ?? '';
    return Object.hasOwn(validos, valor) ? valor : '';
  };
  const page = Number(params.get('page'));
  return {
    busca: (params.get('busca') ?? '').trim(),
    nivel: entre('nivel', NIVEIS),
    // Aluno só vê publicados: estes dois não fazem sentido para ele.
    status: gestao ? entre('status', STATUS) : '',
    meus: gestao && params.get('meus') === '1',
    page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
  };
}

function parametros(filtros: Filtros): URLSearchParams {
  const params = new URLSearchParams();
  for (const nome of ['busca', 'nivel', 'status'] as const) {
    if (filtros[nome] !== '') params.set(nome, filtros[nome]);
  }
  if (filtros.page > 1) params.set('page', String(filtros.page));
  return params;
}

export function caminhoDaApi(filtros: Filtros): string {
  return `/comunicados${filtros.meus ? '/meus' : ''}?${parametros(filtros).toString()}`;
}

export function urlDaLista(filtros: Filtros): string {
  const params = parametros(filtros);
  if (filtros.meus) params.set('meus', '1');
  const texto = params.toString();
  return texto === '' ? '/comunicados' : `/comunicados?${texto}`;
}
