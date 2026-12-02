import { describe, expect, it } from 'vitest';

import { acoesDaGestao, acoesDoAluno } from './regras-comunicado';
import { rotuloDoSegmento } from './rotulos';
import type { Status } from './tipos';

const eu = { id: 'eu', papel: 'ADMIN' } as const;
const admin = { publicarDireto: true, solicitarAutorizacao: false, editarComunicadoDeTerceiro: false, criarComunicado: true };
const gremio = { ...admin, publicarDireto: false, solicitarAutorizacao: true };
const superAdmin = { ...admin, editarComunicadoDeTerceiro: true };
const de = (status: Status, autor = 'eu') => ({ status, autor: { id: autor } });

describe('acoesDaGestao', () => {
  it.each([
    ['RASCUNHO', ['editar', 'publicar', 'duplicar', 'excluir']],
    ['PUBLICADO', ['editar', 'despublicar', 'arquivar', 'duplicar', 'excluir']],
    ['ARQUIVADO', ['duplicar', 'excluir']],
  ] as const)('admin, no próprio %s', (status, esperado) => {
    expect(acoesDaGestao(de(status), eu, admin)).toEqual(esperado);
  });

  it.each([
    ['RASCUNHO', ['editar', 'solicitar', 'duplicar', 'excluir']],
    ['AGUARDANDO_AUTORIZACAO', ['cancelarSolicitacao', 'duplicar', 'excluir']],
    ['AUTORIZADO', ['editar', 'publicar', 'duplicar', 'excluir']],
    ['REJEITADO', ['editar', 'duplicar', 'excluir']],
  ] as const)('grêmio, no próprio %s', (status, esperado) => {
    expect(acoesDaGestao(de(status), eu, gremio)).toEqual(esperado);
  });

  it('de terceiro, só duplica; o Super Admin passa por cima', () => {
    expect(acoesDaGestao(de('PUBLICADO', 'outro'), eu, admin)).toEqual(['duplicar']);
    expect(acoesDaGestao(de('PUBLICADO', 'outro'), eu, superAdmin)).toContain('arquivar');
  });

  it('aluno não tem ação de gestão', () => {
    expect(acoesDaGestao(de('PUBLICADO'), eu, { ...admin, criarComunicado: false })).toEqual([]);
  });
});

describe('acoesDoAluno', () => {
  const agora = new Date('2026-09-10T12:00:00Z');
  const base = {
    status: 'PUBLICADO',
    nivel: 'OPCIONAL',
    inicioExibicao: '2026-09-01T00:00:00Z',
    fimExibicao: '2026-09-20T00:00:00Z',
    inicioEvento: '2026-09-15T00:00:00Z',
  } as const;
  const livre = { status: 'CONFIRMADO', marcadoEm: null } as const;

  it('opcional alterna entre marcar e desmarcar', () => {
    expect(acoesDoAluno(base, livre, agora)).toEqual(['marcar']);
    expect(acoesDoAluno(base, { ...livre, marcadoEm: 'x' }, agora)).toEqual(['desmarcar']);
  });

  it('obrigatório só sai por dispensa, que é reversível', () => {
    const obrigatorio = { ...base, nivel: 'OBRIGATORIO' } as const;
    expect(acoesDoAluno(obrigatorio, livre, agora)).toEqual(['dispensar']);
    expect(acoesDoAluno(obrigatorio, { ...livre, status: 'DISPENSADO' }, agora)).toEqual(['cancelarDispensa', 'dispensar']);
  });

  it.each([
    ['informativo', { ...base, nivel: 'INFORMATIVO' }],
    ['opcional sem evento', { ...base, inicioEvento: null }],
    ['arquivado', { ...base, status: 'ARQUIVADO' }],
    ['fora da exibição', { ...base, fimExibicao: '2026-09-09T00:00:00Z' }],
  ] as const)('%s: nada a fazer', (_caso, comunicado) => {
    expect(acoesDoAluno(comunicado, livre, agora)).toEqual([]);
  });
});

it('segmento: nulo quer dizer todos', () => {
  expect(rotuloDoSegmento({ curso: null, serie: null, turno: null })).toBe('Toda a escola');
  expect(rotuloDoSegmento({ curso: null, serie: 'TERCEIRO', turno: 'TARDE' })).toBe('3º ano, tarde');
});
