import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { api, definirToken, renovarSessao } from './api';

const json = (status: number, corpo: unknown): Response =>
  new Response(JSON.stringify(corpo), { status });
const erro = (status: number, codigo: string): Response =>
  json(status, { codigo, mensagem: codigo, detalhes: null });

let chamadas: Array<{ url: string; auth?: string }>;

function servidor(responder: (url: string, auth?: string) => Response): void {
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const auth = (init.headers as Record<string, string> | undefined)?.Authorization;
    chamadas.push({ url, auth });
    await Promise.resolve();
    return responder(url, auth);
  });
}

const renovacoes = (): number =>
  chamadas.filter((c) => c.url.endsWith('/auth/refresh')).length;

beforeEach(() => {
  chamadas = [];
  definirToken(null);
});
afterEach(() => vi.unstubAllGlobals());

it('token vencido: renova uma vez e repete todas as chamadas simultâneas', async () => {
  definirToken('velho');
  servidor((url, auth) => {
    if (url.endsWith('/auth/refresh')) return json(200, { accessToken: 'novo' });
    return auth === 'Bearer novo' ? json(200, { ok: true }) : erro(401, 'UNAUTHORIZED');
  });

  const respostas = await Promise.all([api('/a'), api('/b'), api('/c')]);
  expect(respostas).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
  expect(renovacoes()).toBe(1);
});

it('renovações simultâneas viram uma só (StrictMode)', async () => {
  servidor(() => json(200, { accessToken: 'novo' }));
  expect(await Promise.all([renovarSessao(), renovarSessao()])).toEqual([true, true]);
  expect(renovacoes()).toBe(1);
});

it('a renovação passa pela trava entre abas', async () => {
  const request = vi.fn((_nome: string, acao: () => Promise<boolean>) => acao());
  vi.stubGlobal('navigator', { locks: { request } });
  servidor(() => json(200, { accessToken: 'novo' }));
  await renovarSessao();
  expect(request).toHaveBeenCalledWith('pidge-refresh', expect.any(Function));
});

it('login errado não tenta renovar nem manda token', async () => {
  definirToken('antigo');
  servidor(() => erro(401, 'CREDENCIAIS_INVALIDAS'));
  await expect(
    api('/auth/login', { metodo: 'POST', corpo: {}, publica: true }),
  ).rejects.toMatchObject({ codigo: 'CREDENCIAIS_INVALIDAS' });
  expect(chamadas).toEqual([{ url: '/api/v1/auth/login', auth: undefined }]);
});

it('senha atual errada na troca não derruba a sessão', async () => {
  definirToken('bom');
  servidor(() => erro(401, 'CREDENCIAIS_INVALIDAS'));
  await expect(
    api('/auth/trocar-senha', { metodo: 'POST', corpo: {} }),
  ).rejects.toMatchObject({ codigo: 'CREDENCIAIS_INVALIDAS' });
  expect(renovacoes()).toBe(0);
});

it('sessão vencida de vez: não entra em laço', async () => {
  definirToken('velho');
  servidor(() => erro(401, 'UNAUTHORIZED'));
  await expect(api('/a')).rejects.toMatchObject({ status: 401 });
  expect(chamadas).toHaveLength(2);
});

it('API fora do ar na renovação não vira logout', async () => {
  servidor(() => new Response('<html>502</html>', { status: 502 }));
  await expect(renovarSessao()).rejects.toMatchObject({ codigo: 'RESPOSTA_INVALIDA' });
});

it('sem rede vira erro com mensagem para gente', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('failed')));
  await expect(api('/a', { publica: true })).rejects.toMatchObject({ codigo: 'SEM_CONEXAO' });
});

it('204 sem corpo, e campos de validação', async () => {
  servidor((url) =>
    url.endsWith('/vazio')
      ? new Response(null, { status: 204 })
      : json(400, {
          codigo: 'BAD_REQUEST',
          mensagem: 'x',
          detalhes: { campos: { novaSenha: ['Curta.'] } },
        }),
  );
  expect(await api('/vazio')).toBeUndefined();
  await expect(api('/x')).rejects.toMatchObject({ campos: { novaSenha: ['Curta.'] } });
});
