import { lerDia } from './agenda';

/**
 * Filtros de lista que moram na URL. Cada campo diz o que aceita; valor fora
 * disso é ignorado em vez de virar 400 da API.
 */
export type Regra =
  | 'texto'
  | 'id'
  | 'dia'
  /** "true" ou "false". */
  | 'booleano'
  /** As chaves de um mapa de rótulos, ou uma lista de valores. */
  | Readonly<Record<string, string>>
  | readonly string[];

export type Filtros<E extends Record<string, Regra>> = { [K in keyof E]: string } & { page: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function aceita(regra: Regra, valor: string): boolean {
  if (regra === 'texto') return true;
  if (regra === 'id') return UUID.test(valor);
  if (regra === 'dia') return lerDia(valor) !== null;
  if (regra === 'booleano') return valor === 'true' || valor === 'false';
  return Array.isArray(regra) ? regra.includes(valor) : Object.hasOwn(regra, valor);
}

export function lerFiltros<E extends Record<string, Regra>>(
  params: URLSearchParams,
  esquema: E,
): Filtros<E> {
  const filtros: Record<string, string | number> = {};
  for (const [nome, regra] of Object.entries(esquema)) {
    const valor = (params.get(nome) ?? '').trim();
    filtros[nome] = valor !== '' && aceita(regra, valor) ? valor : '';
  }
  const page = Number(params.get('page'));
  filtros.page = Number.isSafeInteger(page) && page >= 1 ? page : 1;
  return filtros as Filtros<E>;
}

/** `caminho?...` só com o que tem valor; página 1 não aparece. */
export function comFiltros(caminho: string, filtros: Record<string, string | number>): string {
  const params = new URLSearchParams();
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor === '' || (nome === 'page' && valor === 1)) continue;
    params.set(nome, String(valor));
  }
  const texto = params.toString();
  return texto === '' ? caminho : `${caminho}?${texto}`;
}

/** Os campos de um formulário de filtros, para a URL. A página volta à 1. */
export function doFormulario<E extends Record<string, Regra>>(
  formulario: HTMLFormElement,
  esquema: E,
): Filtros<E> {
  const dados = new FormData(formulario);
  const params = new URLSearchParams();
  for (const nome of Object.keys(esquema)) {
    const valor = dados.get(nome);
    if (typeof valor === 'string') params.set(nome, valor);
  }
  return lerFiltros(params, esquema);
}
