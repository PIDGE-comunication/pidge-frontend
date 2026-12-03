import { expect, it } from 'vitest';

import { comFiltros, lerFiltros } from './filtros';

const esquema = {
  busca: 'texto',
  cursoId: 'id',
  de: 'dia',
  lido: 'booleano',
  status: { CONFIRMADO: 'Confirmado', DISPENSADO: 'Dispensado' },
  ordem: ['asc', 'desc'],
} as const;

it('lê o que é válido e ignora o resto', () => {
  const filtros = lerFiltros(
    new URLSearchParams(
      'busca= ana &cursoId=11111111-1111-4111-8111-111111111111&de=2026-02-30&lido=talvez&status=DISPENSADO&ordem=desc&page=3',
    ),
    esquema,
  );
  expect(filtros).toEqual({
    busca: 'ana',
    cursoId: '11111111-1111-4111-8111-111111111111',
    de: '',
    lido: '',
    status: 'DISPENSADO',
    ordem: 'desc',
    page: 3,
  });
});

it('não aceita chave herdada como valor de mapa', () => {
  expect(lerFiltros(new URLSearchParams('status=toString'), esquema).status).toBe('');
});

it('página inválida vira 1', () => {
  expect(lerFiltros(new URLSearchParams('page=-2'), esquema).page).toBe(1);
  expect(lerFiltros(new URLSearchParams('page=abc'), esquema).page).toBe(1);
});

it('a URL só leva o que tem valor', () => {
  expect(comFiltros('/x', { busca: '', status: 'CONFIRMADO', page: 1 })).toBe('/x?status=CONFIRMADO');
  expect(comFiltros('/x', { busca: '', page: 2 })).toBe('/x?page=2');
  expect(comFiltros('/x', { busca: '', page: 1 })).toBe('/x');
});
