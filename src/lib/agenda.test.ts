import { describe, expect, it } from 'vitest';

import {
  deslocar,
  diaNaEscola,
  diasDoEvento,
  inicioDoDia,
  lerDia,
  periodo,
  rotuloDoDia,
  somarMeses,
  tituloDoPeriodo,
} from './agenda';

it('o dia é o da escola, não o de UTC', () => {
  expect(diaNaEscola(new Date('2026-09-15T01:30:00Z'))).toBe('2026-09-14');
  expect(diaNaEscola(new Date('2026-09-15T03:00:00Z'))).toBe('2026-09-15');
});

it('o dia começa à meia-noite da escola', () => {
  expect(inicioDoDia('2026-12-03')).toBe('2026-12-03T03:00:00.000Z');
});

it('lerDia recusa o que não existe', () => {
  expect(lerDia('2026-02-28')).toBe('2026-02-28');
  expect(lerDia('2026-02-30')).toBeNull();
  expect(lerDia('ontem')).toBeNull();
  expect(lerDia(null)).toBeNull();
});

describe('periodo', () => {
  it('o mês vai do domingo antes do dia 1 ao sábado depois do último', () => {
    // Dezembro de 2026 começa numa terça e termina numa quinta.
    const { dias, de, ate } = periodo('mes', '2026-12-17');
    expect(dias[0]).toBe('2026-11-29');
    expect(dias.at(-1)).toBe('2027-01-02');
    expect(dias).toHaveLength(35);
    expect(de).toBe('2026-11-29T03:00:00.000Z');
    expect(ate).toBe('2027-01-03T03:00:00.000Z');
  });

  it('a semana vai de domingo a sábado', () => {
    const { dias } = periodo('semana', '2026-12-03');
    expect(dias).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
  });
});

it('somar meses cai sempre no dia 1', () => {
  expect(somarMeses('2026-01-31', 1)).toBe('2026-02-01');
  expect(somarMeses('2026-01-15', -1)).toBe('2025-12-01');
});

it('deslocar anda um mês ou uma semana', () => {
  expect(deslocar('mes', '2026-12-17', 1)).toBe('2027-01-01');
  expect(deslocar('semana', '2026-12-03', -1)).toBe('2026-11-26');
});

describe('diasDoEvento', () => {
  it('evento de um dia ocupa um dia', () => {
    expect(diasDoEvento('2026-12-03T13:00:00Z', '2026-12-03T15:00:00Z')).toEqual(['2026-12-03']);
  });

  it('evento que atravessa dias ocupa todos', () => {
    expect(diasDoEvento('2026-12-03T13:00:00Z', '2026-12-05T15:00:00Z')).toEqual([
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
  });

  it('o que termina à meia-noite não ocupa o dia seguinte', () => {
    expect(diasDoEvento('2026-12-03T22:00:00Z', '2026-12-04T03:00:00Z')).toEqual(['2026-12-03']);
  });

  it('sem fim, só o dia do início', () => {
    expect(diasDoEvento('2026-12-03T22:00:00Z', null)).toEqual(['2026-12-03']);
  });
});

it('títulos', () => {
  expect(tituloDoPeriodo('mes', '2026-12-17')).toBe('Dezembro de 2026');
  expect(tituloDoPeriodo('semana', '2026-12-03')).toBe('29 de nov. a 5 de dez.');
  expect(rotuloDoDia('2026-12-08')).toBe('Terça-feira, 8 de dezembro');
});
