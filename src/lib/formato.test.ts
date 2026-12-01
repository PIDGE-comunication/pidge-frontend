import { expect, it } from 'vitest';

import { formatarPeriodo } from './formato';

it('mostra no fuso da escola, mesmo virando o dia em UTC', () => {
  const texto = formatarPeriodo('2026-09-15T01:30:00.000Z', '2026-09-15T02:30:00.000Z');
  expect(texto).toContain('14');
  expect(texto).toContain('22:30 às 23:30');
});

it('evento de mais de um dia mostra os dois', () => {
  expect(
    formatarPeriodo('2026-09-14T16:00:00.000Z', '2026-09-15T16:00:00.000Z'),
  ).toMatch(/14.*até.*15/);
});

it('sem evento', () => expect(formatarPeriodo(null, null)).toBe('Sem evento'));
