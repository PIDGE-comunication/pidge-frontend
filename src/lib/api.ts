/**
 * Único caminho até a API.
 *
 * O access token vive só em memória: em localStorage, qualquer script injetado
 * o leria. Ao recarregar a página, ele volta pelo cookie httpOnly de refresh.
 */
const BASE = '/api/v1';

export class ErroDaApi extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensagem: string,
    readonly detalhes: Record<string, unknown> | null = null,
  ) {
    super(mensagem);
  }

  /** Mensagens por campo, quando o erro é de validação. */
  get campos(): Record<string, string[]> {
    return (this.detalhes?.campos ?? {}) as Record<string, string[]>;
  }
}

let token: string | null = null;
let renovacao: Promise<boolean> | null = null;

export function definirToken(novo: string | null): void {
  token = novo;
}

async function chamar(caminho: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${BASE}${caminho}`, {
      ...init,
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new ErroDaApi(
      0,
      'SEM_CONEXAO',
      'Não foi possível falar com o servidor. Verifique sua conexão.',
    );
  }
}

async function lerErro(resposta: Response): Promise<ErroDaApi> {
  try {
    const corpo = (await resposta.json()) as {
      codigo: string;
      mensagem: string;
      detalhes: Record<string, unknown> | null;
    };
    return new ErroDaApi(resposta.status, corpo.codigo, corpo.mensagem, corpo.detalhes);
  } catch {
    // Proxy com a API fora do ar responde HTML, não o formato da API.
    return new ErroDaApi(
      resposta.status,
      'RESPOSTA_INVALIDA',
      'O servidor não respondeu como esperado. Tente de novo.',
    );
  }
}

async function renovarAgora(): Promise<boolean> {
  const resposta = await chamar('/auth/refresh', { method: 'POST' });
  if (resposta.ok) {
    token = ((await resposta.json()) as { accessToken: string }).accessToken;
    return true;
  }

  const erro = await lerErro(resposta);
  token = null;
  // Só 401 e 403 dizem que a sessão acabou. Queda da API não é logout.
  if (erro.status === 401 || erro.status === 403) return false;
  throw erro;
}

/**
 * Uma renovação por vez, nesta aba (promessa compartilhada) e entre abas (Web
 * Locks): refresh token usado duas vezes revoga todas as sessões do usuário.
 */
export function renovarSessao(): Promise<boolean> {
  renovacao ??= (async () => {
    const travas = globalThis.navigator?.locks;
    return travas === undefined
      ? await renovarAgora()
      : await travas.request('pidge-refresh', renovarAgora);
  })().finally(() => {
    renovacao = null;
  });
  return renovacao;
}

interface Opcoes {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  corpo?: unknown;
  /** Login: um 401 é senha errada, não sessão vencida. */
  publica?: boolean;
}

async function requisitar(caminho: string, opcoes: Opcoes): Promise<Response> {
  const enviar = (): Promise<Response> => {
    const cabecalhos: Record<string, string> = {};
    // FormData: o navegador põe o Content-Type com o separador do multipart.
    const multipart = opcoes.corpo instanceof FormData;
    if (opcoes.corpo !== undefined && !multipart) cabecalhos['Content-Type'] = 'application/json';
    if (token !== null && opcoes.publica !== true) {
      cabecalhos.Authorization = `Bearer ${token}`;
    }
    return chamar(caminho, {
      method: opcoes.metodo ?? 'GET',
      headers: cabecalhos,
      body:
        opcoes.corpo === undefined
          ? undefined
          : multipart
            ? (opcoes.corpo as FormData)
            : JSON.stringify(opcoes.corpo),
    });
  };

  const usado = token;
  let resposta = await enviar();

  // CREDENCIAIS_INVALIDAS com sessão boa é senha atual errada em /trocar-senha.
  if (resposta.status === 401 && opcoes.publica !== true) {
    const erro = await lerErro(resposta);
    if (erro.codigo === 'CREDENCIAIS_INVALIDAS' && caminho === '/auth/trocar-senha') throw erro;

    // Outra chamada pode já ter renovado enquanto esta esperava.
    const renovou = (token !== null && token !== usado) || (await renovarSessao());
    if (!renovou) throw erro;
    resposta = await enviar();
  }

  if (!resposta.ok) throw await lerErro(resposta);
  return resposta;
}

/** Anexo: exige o token, então um link direto não abriria. */
export async function baixar(caminho: string): Promise<Blob> {
  return (await requisitar(caminho, {})).blob();
}

/** Baixa e entrega o arquivo ao navegador, como faria um link. */
export async function salvar(caminho: string, nomeDoArquivo: string): Promise<void> {
  const url = URL.createObjectURL(await baixar(caminho));
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeDoArquivo;
  link.click();
  // O navegador ainda lê o blob depois do clique.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const resposta = await requisitar(caminho, opcoes);
  const texto = await resposta.text();
  return (texto === '' ? undefined : JSON.parse(texto)) as T;
}
