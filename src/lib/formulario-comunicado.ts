import { ErroDaApi } from './api';
import type { components } from './contrato';
import type { ComunicadoDetalhado, Nivel } from './tipos';

type Esquemas = components['schemas'];
export type SegmentoDoFormulario = Esquemas['SegmentoDto'];
export type CorpoDoComunicado = Esquemas['CriarComunicadoDto'];

export const TAMANHO_MAXIMO_DO_CORPO = 10_000;
export const MAXIMO_DE_ANEXOS = 10;
export const TAMANHO_MAXIMO_DO_ANEXO = 5 * 1024 * 1024;
export const TIPOS_DE_ANEXO = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

export interface AnexoDoFormulario {
  id: string;
  nomeArquivo: string;
  tamanhoBytes: number;
}

/** O formulário guarda datas como o `<input type="datetime-local">` as quer. */
export interface Rascunho {
  titulo: string;
  corpo: string;
  nivel: Nivel;
  inicioExibicao: string;
  fimExibicao: string;
  temEvento: boolean;
  inicioEvento: string;
  fimEvento: string;
  local: string;
  segmentos: SegmentoDoFormulario[];
  anexos: AnexoDoFormulario[];
}

export type ErrosDoFormulario = Partial<Record<string, string[]>>;

const FUSO = 'America/Sao_Paulo';
const partes = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Instante UTC → "AAAA-MM-DDTHH:mm" no relógio da escola, e não no do aparelho. */
export function paraHorarioDaEscola(instante: string | Date): string {
  const p = Object.fromEntries(
    partes.formatToParts(new Date(instante)).map((parte) => [parte.type, parte.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** "AAAA-MM-DDTHH:mm" no relógio da escola → ISO em UTC. Vazio ou inválido: null. */
export function deHorarioDaEscola(texto: string): string | null {
  const achado = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(texto);
  if (achado === null) return null;
  const [ano, mes, dia, hora, minuto] = achado.slice(1).map(Number) as [number, number, number, number, number];
  const parede = Date.UTC(ano, mes - 1, dia, hora, minuto);
  if (Number.isNaN(parede)) return null;
  // O fuso da escola pode ter mudado de deslocamento: acerta duas vezes.
  let instante = parede;
  for (let i = 0; i < 2; i++) {
    const visto = Date.parse(`${paraHorarioDaEscola(new Date(instante))}:00Z`);
    instante += parede - visto;
  }
  return paraHorarioDaEscola(new Date(instante)) === texto ? new Date(instante).toISOString() : null;
}

const UMA_HORA = 60 * 60 * 1000;

export function rascunhoVazio(agora: Date): Rascunho {
  const proximaHora = new Date(Math.ceil(agora.getTime() / UMA_HORA) * UMA_HORA);
  return {
    titulo: '',
    corpo: '',
    nivel: 'INFORMATIVO',
    inicioExibicao: paraHorarioDaEscola(proximaHora),
    fimExibicao: paraHorarioDaEscola(new Date(proximaHora.getTime() + 7 * 24 * UMA_HORA)),
    temEvento: false,
    inicioEvento: '',
    fimEvento: '',
    local: '',
    segmentos: [{ cursoId: null, serie: null, turno: null }],
    anexos: [],
  };
}

export function rascunhoDe(comunicado: ComunicadoDetalhado): Rascunho {
  return {
    titulo: comunicado.titulo,
    corpo: comunicado.corpo,
    nivel: comunicado.nivel,
    inicioExibicao: paraHorarioDaEscola(comunicado.inicioExibicao),
    fimExibicao: paraHorarioDaEscola(comunicado.fimExibicao),
    temEvento: comunicado.inicioEvento !== null,
    inicioEvento: comunicado.inicioEvento === null ? '' : paraHorarioDaEscola(comunicado.inicioEvento),
    fimEvento: comunicado.fimEvento === null ? '' : paraHorarioDaEscola(comunicado.fimEvento),
    local: comunicado.local ?? '',
    segmentos: comunicado.segmentos.map(({ cursoId, serie, turno }) => ({ cursoId, serie, turno })),
    anexos: [...comunicado.anexos]
      .sort((a, b) => a.ordem - b.ordem)
      .map(({ id, nomeArquivo, tamanhoBytes }) => ({ id, nomeArquivo, tamanhoBytes })),
  };
}

/** Obrigatório sempre tem evento (§5.4.1, regra 4). */
export const temEvento = (r: Pick<Rascunho, 'nivel' | 'temEvento'>): boolean =>
  r.nivel === 'OBRIGATORIO' || r.temEvento;

export function corpoDaRequisicao(r: Rascunho): CorpoDoComunicado {
  const evento = temEvento(r);
  const local = r.local.trim();
  return {
    titulo: r.titulo.trim(),
    corpo: r.corpo,
    nivel: r.nivel,
    // Data inválida já foi barrada por `validar`; '' faz a API responder o campo.
    inicioExibicao: deHorarioDaEscola(r.inicioExibicao) ?? '',
    fimExibicao: deHorarioDaEscola(r.fimExibicao) ?? '',
    inicioEvento: evento ? deHorarioDaEscola(r.inicioEvento) : null,
    fimEvento: evento ? deHorarioDaEscola(r.fimEvento) : null,
    local: local === '' ? null : local,
    segmentos: r.segmentos,
    anexosIds: r.anexos.map((anexo) => anexo.id),
  };
}

/**
 * As validações da §5.4.1 que dá para fazer sem a API, para avisar antes de
 * enviar. A última palavra é dela (alcance, anexos e o resto).
 */
export function validar(r: Rascunho): ErrosDoFormulario {
  const erros: ErrosDoFormulario = {};
  const adicionar = (campo: string, mensagem: string) => {
    erros[campo] = [...(erros[campo] ?? []), mensagem];
  };
  if (r.titulo.trim() === '') adicionar('titulo', 'O título é obrigatório.');
  if (r.corpo.trim() === '') adicionar('corpo', 'O texto é obrigatório.');
  if (r.corpo.length > TAMANHO_MAXIMO_DO_CORPO) {
    adicionar('corpo', `O texto passa de ${TAMANHO_MAXIMO_DO_CORPO.toLocaleString('pt-BR')} caracteres.`);
  }

  const inicioExibicao = deHorarioDaEscola(r.inicioExibicao);
  const fimExibicao = deHorarioDaEscola(r.fimExibicao);
  if (inicioExibicao === null) adicionar('inicioExibicao', 'Informe data e hora.');
  if (fimExibicao === null) adicionar('fimExibicao', 'Informe data e hora.');
  else if (inicioExibicao !== null && fimExibicao <= inicioExibicao) {
    adicionar('fimExibicao', 'O fim da exibição precisa ser depois do início.');
  }

  if (temEvento(r)) {
    const inicioEvento = deHorarioDaEscola(r.inicioEvento);
    const fimEvento = deHorarioDaEscola(r.fimEvento);
    if (inicioEvento === null) {
      adicionar('inicioEvento', r.nivel === 'OBRIGATORIO' ? 'Comunicado obrigatório precisa de evento.' : 'Informe data e hora.');
    }
    if (fimEvento === null) adicionar('fimEvento', 'Informe data e hora.');
    else if (inicioEvento !== null && fimEvento <= inicioEvento) {
      adicionar('fimEvento', 'O fim do evento precisa ser depois do início.');
    } else if (
      inicioEvento !== null &&
      inicioExibicao !== null &&
      fimExibicao !== null &&
      (inicioEvento < inicioExibicao || fimEvento > fimExibicao)
    ) {
      adicionar('inicioEvento', 'O evento precisa acontecer dentro do período de exibição.');
    }
  }

  if (r.segmentos.length === 0) adicionar('segmentos', 'Escolha pelo menos um público.');
  if (r.anexos.length > MAXIMO_DE_ANEXOS) adicionar('anexos', `No máximo ${MAXIMO_DE_ANEXOS} anexos.`);
  return erros;
}

/** Erro da API → mensagem no campo certo. O que não tem campo volta em `geral`. */
export function errosDaApi(erro: ErroDaApi): { campos: ErrosDoFormulario; geral: string | null } {
  if (Object.keys(erro.campos).length > 0) {
    const campos: ErrosDoFormulario = {};
    for (const [caminho, mensagens] of Object.entries(erro.campos)) {
      // "segmentos.0.cursoId" aparece junto da segmentação.
      const campo = caminho.startsWith('segmentos.') ? 'segmentos' : caminho;
      campos[campo] = [...(campos[campo] ?? []), ...mensagens];
    }
    return { campos, geral: null };
  }
  const campo: string | null =
    erro.codigo === 'JANELA_INVALIDA'
      ? typeof erro.detalhes?.campo === 'string'
        ? erro.detalhes.campo
        : 'inicioEvento'
      : erro.codigo === 'SEGMENTO_VAZIO'
        ? 'segmentos'
        : erro.codigo === 'ANEXO_INVALIDO'
          ? 'anexos'
          : null;
  return campo === null
    ? { campos: {}, geral: erro.message }
    : { campos: { [campo]: [erro.message] }, geral: null };
}

export function tamanhoLegivel(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
}

/** Recusa no aparelho o que a API recusaria, sem gastar o envio. */
export function problemaDoArquivo(arquivo: { type: string; size: number }): string | null {
  if (!TIPOS_DE_ANEXO.includes(arquivo.type)) return 'Envie PNG, JPEG, WebP ou PDF.';
  if (arquivo.size > TAMANHO_MAXIMO_DO_ANEXO) return 'O arquivo passa de 5 MB.';
  return null;
}
