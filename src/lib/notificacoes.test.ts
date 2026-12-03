import { expect, it } from 'vitest';

import { linkDisponivel } from './notificacoes';

const id = '11111111-1111-4111-8111-111111111111';

it('só leva a telas que existem', () => {
  expect(linkDisponivel(`/comunicados/${id}`)).toBe(`/comunicados/${id}`);
  expect(linkDisponivel(`/autorizacoes/${id}`)).toBe(`/autorizacoes/${id}`);
  expect(linkDisponivel('/agenda')).toBe('/agenda');
  expect(linkDisponivel(`/conflitos?conflito=${id}`)).toBe(`/conflitos?conflito=${id}`);
  for (const ainda of [`/comunicados/${id}/participantes`]) {
    expect(linkDisponivel(ainda)).toBeNull();
  }
  expect(linkDisponivel(null)).toBeNull();
  expect(linkDisponivel('https://fora.example/comunicados/' + id)).toBeNull();
});
