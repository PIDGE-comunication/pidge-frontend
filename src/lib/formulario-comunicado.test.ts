import { describe, expect, it } from 'vitest';

import { ErroDaApi } from './api';
import {
  corpoDaRequisicao,
  deHorarioDaEscola,
  errosDaApi,
  paraHorarioDaEscola,
  problemaDoArquivo,
  rascunhoVazio,
  validar,
  type Rascunho,
} from './formulario-comunicado';

describe('horário da escola', () => {
  it('ida e volta em UTC-3, qualquer que seja o fuso do aparelho', () => {
    expect(deHorarioDaEscola('2026-09-14T13:00')).toBe('2026-09-14T16:00:00.000Z');
    expect(paraHorarioDaEscola('2026-09-14T16:00:00.000Z')).toBe('2026-09-14T13:00');
    // Perto da meia-noite o dia muda.
    expect(deHorarioDaEscola('2026-12-31T22:30')).toBe('2027-01-01T01:30:00.000Z');
  });

  it('texto vazio ou data impossível vira null', () => {
    expect(deHorarioDaEscola('')).toBeNull();
    expect(deHorarioDaEscola('2026-02-30T10:00')).toBeNull();
  });
});

const valido = (): Rascunho => ({
  ...rascunhoVazio(new Date('2026-09-01T12:10:00Z')),
  titulo: ' Simulado ',
  corpo: 'Texto',
});

describe('validar', () => {
  it('rascunho vazio pede título e texto', () => {
    expect(Object.keys(validar(rascunhoVazio(new Date())))).toEqual(['titulo', 'corpo']);
  });

  it('começa na próxima hora e fica uma semana', () => {
    const r = rascunhoVazio(new Date('2026-09-01T12:10:00Z'));
    expect([r.inicioExibicao, r.fimExibicao]).toEqual(['2026-09-01T10:00', '2026-09-08T10:00']);
  });

  it('fim antes do início', () => {
    expect(validar({ ...valido(), fimExibicao: '2026-09-01T09:00' })).toHaveProperty('fimExibicao');
  });

  it('obrigatório exige evento, mesmo com a caixa desmarcada', () => {
    expect(validar({ ...valido(), nivel: 'OBRIGATORIO', temEvento: false })).toHaveProperty('inicioEvento');
  });

  it('evento fora da exibição', () => {
    const r = { ...valido(), temEvento: true, inicioEvento: '2026-09-10T08:00', fimEvento: '2026-09-10T10:00' };
    expect(validar(r).inicioEvento?.[0]).toMatch(/dentro do período/);
    expect(validar({ ...r, inicioEvento: '2026-09-02T08:00', fimEvento: '2026-09-02T10:00' })).toEqual({});
  });
});

it('corpo: apara, converte para UTC e descarta evento desligado', () => {
  const r = { ...valido(), inicioEvento: '2026-09-02T08:00', fimEvento: '2026-09-02T10:00', local: '  ' };
  expect(corpoDaRequisicao(r)).toMatchObject({
    titulo: 'Simulado',
    inicioExibicao: '2026-09-01T13:00:00.000Z',
    inicioEvento: null,
    fimEvento: null,
    local: null,
  });
  expect(corpoDaRequisicao({ ...r, temEvento: true }).inicioEvento).toBe('2026-09-02T11:00:00.000Z');
});

describe('errosDaApi', () => {
  it('validação por campo; segmento vai para "segmentos"', () => {
    const erro = new ErroDaApi(400, 'VALIDACAO', 'x', {
      campos: { titulo: ['a'], 'segmentos.0.cursoId': ['b'] },
    });
    expect(errosDaApi(erro)).toEqual({ campos: { titulo: ['a'], segmentos: ['b'] }, geral: null });
  });

  it('erros de domínio com lugar no formulário', () => {
    expect(errosDaApi(new ErroDaApi(422, 'JANELA_INVALIDA', 'm', { campo: 'fimEvento' })).campos).toEqual({ fimEvento: ['m'] });
    expect(errosDaApi(new ErroDaApi(422, 'SEGMENTO_VAZIO', 'm')).campos).toEqual({ segmentos: ['m'] });
    expect(errosDaApi(new ErroDaApi(403, 'NAO_E_AUTOR', 'm'))).toEqual({ campos: {}, geral: 'm' });
  });
});

it('arquivo: tipo e tamanho', () => {
  expect(problemaDoArquivo({ type: 'application/pdf', size: 1000 })).toBeNull();
  expect(problemaDoArquivo({ type: 'text/plain', size: 1 })).toMatch(/PDF/);
  expect(problemaDoArquivo({ type: 'image/png', size: 6 * 1024 * 1024 })).toMatch(/5 MB/);
});
