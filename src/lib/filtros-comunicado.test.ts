import { expect, it } from 'vitest';

import { caminhoDaApi, lerFiltros, urlDaLista } from './filtros-comunicado';

const ler = (texto: string, gestao = true) => lerFiltros(new URLSearchParams(texto), gestao);

it('ida e volta pela URL', () => {
  const texto = '/comunicados?busca=prova+final&nivel=OPCIONAL&status=RASCUNHO&page=2&meus=1';
  expect(urlDaLista(ler(texto.split('?')[1] ?? ''))).toBe(texto);
});

it('valor inválido é ignorado', () => {
  expect(ler('nivel=X&status=toString&page=-1')).toEqual({ busca: '', nivel: '', status: '', meus: false, page: 1 });
  expect(ler('page=1.5').page).toBe(1);
});

it('"meus" troca a rota da API', () => {
  expect(caminhoDaApi(ler('meus=1'))).toMatch(/^\/comunicados\/meus\?/);
});

it('aluno não filtra por status nem por autoria', () => {
  expect(ler('status=RASCUNHO&meus=1', false)).toMatchObject({ status: '', meus: false });
});
