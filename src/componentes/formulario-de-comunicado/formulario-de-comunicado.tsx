'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';

import estilos from './formulario-de-comunicado.module.css';
import { ListaDeConflitos } from '@/componentes/conflitos/conflitos';
import { Dialogo } from '@/componentes/dialogo/dialogo';
import { Markdown } from '@/componentes/markdown/markdown';
import { api, ErroDaApi } from '@/lib/api';
import type { components } from '@/lib/contrato';
import {
  corpoDaRequisicao,
  deHorarioDaEscola,
  errosDaApi,
  MAXIMO_DE_ANEXOS,
  problemaDoArquivo,
  tamanhoLegivel,
  temEvento,
  TAMANHO_MAXIMO_DO_CORPO,
  TIPOS_DE_ANEXO,
  validar,
  type ErrosDoFormulario,
  type Rascunho,
  type SegmentoDoFormulario,
} from '@/lib/formulario-comunicado';
import { NIVEIS, SERIES, TURNOS } from '@/lib/rotulos';
import type { ComunicadoDetalhado, ConflitoPotencial, Nivel, Status } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

type Esquemas = components['schemas'];
type Curso = Esquemas['CursoDaResposta'];
type Alcance = Esquemas['AlcanceDaSegmentacao'];

const DESCRICOES: Record<Nivel, string> = {
  INFORMATIVO: 'Só para leitura.',
  OPCIONAL: 'Com evento, o aluno escolhe se coloca na agenda.',
  OBRIGATORIO: 'Entra na agenda de todo o público; o aluno só sai pedindo dispensa.',
};

const AVISOS: Partial<Record<Status, string>> = {
  PUBLICADO:
    'Este comunicado já está publicado: as mudanças valem assim que você salvar, e quem tem o evento na agenda é avisado se data, horário ou local mudarem.',
  AUTORIZADO: 'Editar devolve o comunicado a rascunho, e a autorização precisa ser pedida de novo.',
  REJEITADO: 'Ao salvar, o comunicado volta a rascunho e pode ser enviado para autorização de novo.',
};

interface Props {
  inicial: Rascunho;
  /** Ausente: criação. */
  comunicado?: { id: string; status: Status };
}

export function FormularioDeComunicado({ inicial, comunicado }: Props) {
  const router = useRouter();
  const [r, setR] = useState(inicial);
  const [erros, setErros] = useState<ErrosDoFormulario>({});
  const [previa, setPrevia] = useState(false);
  const [previstos, setPrevistos] = useState<ConflitoPotencial[]>([]);
  const [conflitos, setConflitos] = useState<ConflitoPotencial[]>([]);
  const salvo = useRef(false);
  // Enviados nesta tela: se saírem da lista, são apagados na hora.
  const enviadosAgora = useRef(new Set<string>());
  const formulario = useRef<HTMLFormElement>(null);
  const salvar = useAcao();
  const envio = useAcao();
  const cursos = useConsulta<Curso[]>('/cursos?incluirInativos=true');

  const mudar = <K extends keyof Rascunho>(campo: K, valor: Rascunho[K]) => {
    setR((atual) => ({ ...atual, [campo]: valor }));
    setErros(({ [campo]: _, ...resto }) => resto);
  };

  const alterado = JSON.stringify(r) !== JSON.stringify(inicial);
  useEffect(() => {
    if (!alterado) return;
    const avisar = (evento: BeforeUnloadEvent) => {
      if (!salvo.current) evento.preventDefault();
    };
    addEventListener('beforeunload', avisar);
    return () => removeEventListener('beforeunload', avisar);
  }, [alterado]);

  const alcance = useAlcance(r.segmentos);
  const evento = temEvento(r);

  /** Dry-run de conflitos ao sair dos campos de data e de público (§5.4). */
  async function verificarConflitos(): Promise<void> {
    const inicioEvento = deHorarioDaEscola(r.inicioEvento);
    const fimEvento = deHorarioDaEscola(r.fimEvento);
    if (!evento || inicioEvento === null || fimEvento === null || fimEvento <= inicioEvento) {
      setPrevistos([]);
      return;
    }
    try {
      const resposta = await api<{ conflitos: ConflitoPotencial[] }>('/comunicados/verificar-conflitos', {
        metodo: 'POST',
        corpo: { comunicadoId: comunicado?.id, inicioEvento, fimEvento, segmentos: r.segmentos },
      });
      setPrevistos(resposta.conflitos);
    } catch {
      // É só um aviso antecipado: a publicação confere de novo.
    }
  }

  async function enviar(confirmados: ConflitoPotencial[]): Promise<void> {
    const corpo = corpoDaRequisicao(r);
    try {
      const resposta =
        comunicado === undefined
          ? await api<ComunicadoDetalhado>('/comunicados', { metodo: 'POST', corpo })
          : await api<ComunicadoDetalhado>(`/comunicados/${comunicado.id}`, {
              metodo: 'PATCH',
              corpo: { ...corpo, confirmarConflitos: confirmados.map((c) => c.comunicadoId) },
            });
      salvo.current = true;
      router.push(`/comunicados/${resposta.id}`);
    } catch (motivo) {
      if (!(motivo instanceof ErroDaApi)) throw motivo;
      if (motivo.codigo === 'CONFLITO_DE_AGENDA') {
        // O 409 traz só os que ainda não foram aceitos (§6.3).
        const novos = (motivo.detalhes?.conflitos ?? []) as ConflitoPotencial[];
        setConflitos([...confirmados, ...novos]);
        return;
      }
      const { campos, geral } = errosDaApi(motivo);
      setErros(campos);
      focarPrimeiroErro();
      if (geral !== null) throw motivo;
    }
  }

  function focarPrimeiroErro(): void {
    requestAnimationFrame(() => {
      formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const locais = validar(r);
    setErros(locais);
    if (Object.keys(locais).length > 0) {
      setPrevia(false);
      focarPrimeiroErro();
      return;
    }
    void salvar.executar(() => enviar([]));
  }

  async function anexar(evento: ChangeEvent<HTMLInputElement>): Promise<void> {
    const arquivos = [...(evento.target.files ?? [])];
    evento.target.value = '';
    const problemas: string[] = [];
    let total = r.anexos.length;
    for (const arquivo of arquivos) {
      const problema =
        total >= MAXIMO_DE_ANEXOS ? `No máximo ${MAXIMO_DE_ANEXOS} anexos.` : problemaDoArquivo(arquivo);
      if (problema !== null) {
        problemas.push(`${arquivo.name}: ${problema}`);
        continue;
      }
      const dados = new FormData();
      dados.append('arquivo', arquivo);
      try {
        const criado = await api<Esquemas['UploadCriado']>('/uploads', { metodo: 'POST', corpo: dados });
        enviadosAgora.current.add(criado.id);
        total += 1;
        setR((atual) => ({
          ...atual,
          anexos: [...atual.anexos, { id: criado.id, nomeArquivo: arquivo.name, tamanhoBytes: arquivo.size }],
        }));
      } catch (motivo) {
        if (motivo instanceof ErroDaApi && motivo.status === 401) throw motivo;
        const mensagem =
          motivo instanceof ErroDaApi && motivo.status === 413 ? 'O arquivo passa de 5 MB.' : motivo instanceof Error ? motivo.message : 'Falhou.';
        problemas.push(`${arquivo.name}: ${mensagem}`);
      }
    }
    setErros(({ anexos: _, ...resto }) => (problemas.length === 0 ? resto : { ...resto, anexos: problemas }));
  }

  function removerAnexo(id: string): void {
    mudar(
      'anexos',
      r.anexos.filter((anexo) => anexo.id !== id),
    );
    // Anexo que já era do comunicado só se desvincula ao salvar.
    if (enviadosAgora.current.delete(id)) {
      api(`/uploads/${id}`, { metodo: 'DELETE' }).catch(() => {
        // A rotina de manutenção apaga o órfão depois.
      });
    }
  }

  const ocupado = salvar.ocupado || envio.ocupado;

  return (
    <>
      <form ref={formulario} className={estilos.formulario} onSubmit={aoEnviar} noValidate>
        {comunicado !== undefined && AVISOS[comunicado.status] !== undefined && (
          <p className={estilos.aviso}>{AVISOS[comunicado.status]}</p>
        )}

        <Rotulado rotulo="Título" erros={erros.titulo}>
          {(props) => (
            <input {...props} value={r.titulo} maxLength={200} onChange={(e) => mudar('titulo', e.target.value)} />
          )}
        </Rotulado>

        <fieldset className={estilos.grupo}>
          <legend>Nível</legend>
          {(Object.keys(NIVEIS) as Nivel[]).map((nivel) => (
            <label key={nivel} className={estilos.opcao}>
              <input
                type="radio"
                name="nivel"
                checked={r.nivel === nivel}
                onChange={() => {
                  mudar('nivel', nivel);
                  setErros(({ inicioEvento: _, ...resto }) => resto);
                }}
              />
              <span>
                <strong>{NIVEIS[nivel]}</strong>
                <span className={estilos.dica}>{DESCRICOES[nivel]}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className={estilos.corpo}>
          <div className={estilos.abas}>
            <span id="rotulo-corpo" className={estilos.rotulo}>
              Texto
            </span>
            <button type="button" aria-pressed={previa} onClick={() => setPrevia(!previa)}>
              {previa ? 'Voltar a escrever' : 'Ver como fica'}
            </button>
          </div>
          {previa ? (
            <div className={estilos.previa}>
              {r.corpo.trim() === '' ? <p className={estilos.dica}>Nada escrito ainda.</p> : <Markdown texto={r.corpo} />}
            </div>
          ) : (
            <>
              <textarea
                id="corpo"
                aria-labelledby="rotulo-corpo"
                aria-describedby="dica-corpo erro-corpo"
                aria-invalid={erros.corpo !== undefined}
                value={r.corpo}
                onChange={(e) => mudar('corpo', e.target.value)}
              />
              <p id="dica-corpo" className={estilos.dica}>
                Aceita Markdown: **negrito**, _itálico_, listas com &quot;-&quot; e títulos com &quot;##&quot;.{' '}
                <span className={r.corpo.length > TAMANHO_MAXIMO_DO_CORPO ? estilos.excesso : undefined}>
                  {r.corpo.length.toLocaleString('pt-BR')} de {TAMANHO_MAXIMO_DO_CORPO.toLocaleString('pt-BR')}{' '}
                  caracteres.
                </span>
              </p>
            </>
          )}
          <Erros id="erro-corpo" erros={erros.corpo} />
        </div>

        <div onBlur={() => void verificarConflitos()} className={estilos.datas}>
          <fieldset className={estilos.grupo}>
            <legend>Período de exibição</legend>
            <p className={estilos.dica}>Quando o comunicado aparece para os alunos. Horário de Brasília.</p>
            <div className={estilos.par}>
              <DataHora rotulo="De" valor={r.inicioExibicao} erros={erros.inicioExibicao} aoMudar={(v) => mudar('inicioExibicao', v)} />
              <DataHora rotulo="Até" valor={r.fimExibicao} erros={erros.fimExibicao} aoMudar={(v) => mudar('fimExibicao', v)} />
            </div>
          </fieldset>

          <fieldset className={estilos.grupo}>
            <legend>Evento</legend>
            <label className={estilos.opcao}>
              <input
                type="checkbox"
                checked={evento}
                disabled={r.nivel === 'OBRIGATORIO'}
                onChange={(e) => mudar('temEvento', e.target.checked)}
              />
              <span>
                Tem data e horário
                {r.nivel === 'OBRIGATORIO' && <span className={estilos.dica}>Obrigatório sempre tem evento.</span>}
              </span>
            </label>
            {evento && (
              <>
                <div className={estilos.par}>
                  <DataHora rotulo="Começa" valor={r.inicioEvento} erros={erros.inicioEvento} aoMudar={(v) => mudar('inicioEvento', v)} />
                  <DataHora rotulo="Termina" valor={r.fimEvento} erros={erros.fimEvento} aoMudar={(v) => mudar('fimEvento', v)} />
                </div>
                <Rotulado rotulo="Local (opcional)" erros={erros.local}>
                  {(props) => (
                    <input {...props} value={r.local} maxLength={200} onChange={(e) => mudar('local', e.target.value)} />
                  )}
                </Rotulado>
              </>
            )}
          </fieldset>

          <fieldset className={estilos.grupo}>
            <legend>Para quem</legend>
            <p className={estilos.dica}>Cada linha soma um público. &quot;Todos&quot; não filtra aquele campo.</p>
            {r.segmentos.map((segmento, indice) => (
              <LinhaDeSegmento
                key={indice}
                numero={indice + 1}
                segmento={segmento}
                cursos={cursos.dados ?? []}
                invalido={erros.segmentos !== undefined}
                aoMudar={(novo) => mudar('segmentos', r.segmentos.map((s, i) => (i === indice ? novo : s)))}
                aoRemover={
                  r.segmentos.length > 1
                    ? () => mudar('segmentos', r.segmentos.filter((_, i) => i !== indice))
                    : undefined
                }
              />
            ))}
            <button
              type="button"
              className={estilos.secundario}
              onClick={() => mudar('segmentos', [...r.segmentos, { cursoId: null, serie: null, turno: null }])}
            >
              Adicionar público
            </button>
            {cursos.erro !== null && <p className={estilos.erro}>Não foi possível carregar os cursos.</p>}
            <p className={estilos.alcance} aria-live="polite">
              {alcance === undefined
                ? 'Calculando alcance…'
                : alcance === null
                  ? 'Não foi possível calcular o alcance.'
                  : alcanceEmTexto(alcance)}
            </p>
            <Erros id="erro-segmentos" erros={erros.segmentos} />
          </fieldset>
        </div>

        {previstos.length > 0 && (
          <section className={estilos.conflitos} aria-live="polite">
            <h2>Esse horário já está ocupado</h2>
            <p>Dá para salvar, mas publicar vai pedir confirmação:</p>
            <ListaDeConflitos conflitos={previstos} />
          </section>
        )}

        <fieldset className={estilos.grupo}>
          <legend>Anexos</legend>
          <p className={estilos.dica}>PNG, JPEG, WebP ou PDF, até 5 MB cada, no máximo {MAXIMO_DE_ANEXOS}.</p>
          {r.anexos.length > 0 && (
            <ul className={estilos.anexos}>
              {r.anexos.map((anexo) => (
                <li key={anexo.id}>
                  <span>
                    {anexo.nomeArquivo} <span className={estilos.dica}>({tamanhoLegivel(anexo.tamanhoBytes)})</span>
                  </span>
                  <button type="button" onClick={() => removerAnexo(anexo.id)} aria-label={`Remover ${anexo.nomeArquivo}`}>
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
          {r.anexos.length < MAXIMO_DE_ANEXOS && (
            <label className={estilos.arquivo}>
              {envio.ocupado ? 'Enviando…' : 'Escolher arquivos'}
              <input
                type="file"
                multiple
                accept={TIPOS_DE_ANEXO.join(',')}
                disabled={envio.ocupado}
                onChange={(e) => void envio.executar(() => anexar(e))}
              />
            </label>
          )}
          <Erros id="erro-anexos" erros={erros.anexos ?? (envio.erro === null ? undefined : [envio.erro])} />
        </fieldset>

        {salvar.erro !== null && conflitos.length === 0 && (
          <p role="alert" className={estilos.erro}>
            {salvar.erro}
          </p>
        )}
        {Object.keys(erros).length > 0 && (
          <p role="alert" className={estilos.erro}>
            Corrija os campos marcados.
          </p>
        )}

        <div className={estilos.botoes}>
          <button type="submit" className={estilos.principal} disabled={ocupado}>
            {salvar.ocupado ? 'Salvando…' : comunicado === undefined ? 'Criar rascunho' : 'Salvar alterações'}
          </button>
          <Link href={comunicado === undefined ? '/comunicados' : `/comunicados/${comunicado.id}`}>Cancelar</Link>
        </div>
      </form>

        {conflitos.length > 0 && (
          <Dialogo
            titulo="Há conflito de agenda"
            confirmar="Salvar mesmo assim"
            ocupado={salvar.ocupado}
            erro={salvar.erro}
            aoFechar={() => {
              salvar.limparErro();
              setConflitos([]);
            }}
            aoConfirmar={() => void salvar.executar(() => enviar(conflitos))}
          >
            <ListaDeConflitos conflitos={conflitos} />
          </Dialogo>
        )}
    </>
  );
}

function alcanceEmTexto(alcance: Alcance): string {
  if (alcance.totalAlunos === 0) return 'Nenhum aluno recebe com esse público.';
  const total = alcance.totalAlunos === 1 ? '1 aluno recebe' : `${alcance.totalAlunos} alunos recebem`;
  const quebra = alcance.quebraPorCurso
    .filter((curso) => curso.totalAlunos > 0)
    .map((curso) => `${curso.sigla} ${curso.totalAlunos}`)
    .join(', ');
  return quebra === '' ? `${total}.` : `${total} (${quebra}).`;
}

/** Prévia de alcance (§5.3), meio segundo depois da última mudança. */
function useAlcance(segmentos: SegmentoDoFormulario[]): Alcance | null | undefined {
  const chave = JSON.stringify(segmentos);
  const [resultado, setResultado] = useState<{ chave: string; alcance: Alcance | null } | null>(null);
  useEffect(() => {
    let ativo = true;
    const espera = setTimeout(() => {
      api<Alcance>('/segmentos/previa', { metodo: 'POST', corpo: { segmentos: JSON.parse(chave) as unknown } }).then(
        (alcance) => ativo && setResultado({ chave, alcance }),
        () => ativo && setResultado({ chave, alcance: null }),
      );
    }, 500);
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [chave]);
  return resultado?.chave === chave ? resultado.alcance : undefined;
}

interface PropsDoCampo {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
}

function Rotulado({
  rotulo,
  erros,
  children,
}: {
  rotulo: string;
  erros?: string[];
  children: (props: PropsDoCampo) => ReactNode;
}) {
  const id = useId();
  const invalido = erros !== undefined;
  return (
    <div className={estilos.campo}>
      <label htmlFor={id} className={estilos.rotulo}>
        {rotulo}
      </label>
      {children({ id, 'aria-invalid': invalido, 'aria-describedby': invalido ? `${id}-erro` : undefined })}
      <Erros id={`${id}-erro`} erros={erros} />
    </div>
  );
}

function DataHora({
  rotulo,
  valor,
  erros,
  aoMudar,
}: {
  rotulo: string;
  valor: string;
  erros?: string[];
  aoMudar: (valor: string) => void;
}) {
  return (
    <Rotulado rotulo={rotulo} erros={erros}>
      {(props) => <input {...props} type="datetime-local" value={valor} onChange={(e) => aoMudar(e.target.value)} />}
    </Rotulado>
  );
}

function Erros({ id, erros }: { id: string; erros?: string[] }) {
  if (erros === undefined || erros.length === 0) return null;
  return (
    <p id={id} className={estilos.erro}>
      {erros.join(' ')}
    </p>
  );
}

function LinhaDeSegmento({
  numero,
  segmento,
  cursos,
  invalido,
  aoMudar,
  aoRemover,
}: {
  numero: number;
  segmento: SegmentoDoFormulario;
  cursos: Curso[];
  invalido: boolean;
  aoMudar: (segmento: SegmentoDoFormulario) => void;
  aoRemover?: () => void;
}) {
  // Curso desativado só aparece se este comunicado já o usa.
  const visiveis = cursos.filter((curso) => curso.ativo || curso.id === segmento.cursoId);
  return (
    <div className={estilos.segmento} role="group" aria-label={`Público ${numero}`}>
      <label>
        Curso
        <select
          aria-invalid={invalido}
          value={segmento.cursoId ?? ''}
          onChange={(e) => aoMudar({ ...segmento, cursoId: e.target.value === '' ? null : e.target.value })}
        >
          <option value="">Todos os cursos</option>
          {visiveis.map((curso) => (
            <option key={curso.id} value={curso.id}>
              {curso.nome}
              {!curso.ativo && ' (desativado)'}
            </option>
          ))}
        </select>
      </label>
      <label>
        Série
        <select
          aria-invalid={invalido}
          value={segmento.serie ?? ''}
          onChange={(e) =>
            aoMudar({ ...segmento, serie: e.target.value === '' ? null : (e.target.value as keyof typeof SERIES) })
          }
        >
          <option value="">Todas</option>
          {Object.entries(SERIES).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </label>
      <label>
        Turno
        <select
          aria-invalid={invalido}
          value={segmento.turno ?? ''}
          onChange={(e) =>
            aoMudar({ ...segmento, turno: e.target.value === '' ? null : (e.target.value as keyof typeof TURNOS) })
          }
        >
          <option value="">Todos</option>
          {Object.entries(TURNOS).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </label>
      {aoRemover !== undefined && (
        <button type="button" onClick={aoRemover} aria-label={`Remover público ${numero}`}>
          Remover
        </button>
      )}
    </div>
  );
}
