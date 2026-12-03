import type { components } from './contrato';

type Esquemas = components['schemas'];

export type Usuario = Esquemas['UsuarioDaResposta'];
export type Papel = Usuario['papel'];
export type Permissoes = Esquemas['PermissoesEfetivas'];
export type RespostaDeLogin = Esquemas['RespostaDeLogin'];
export type RespostaDeEu = Esquemas['RespostaDeEu'];
export type Comunicado = Esquemas['ComunicadoResumido'];
export type ComunicadoDetalhado = Esquemas['ComunicadoDetalhado'];
export type Anexo = Esquemas['AnexoDaResposta'];
/** O contrato diz que `curso` nunca é nulo, mas em "todos os cursos" a API manda null. */
export type Segmento = Omit<Esquemas['SegmentoDaResposta'], 'curso'> & {
  curso: Esquemas['SegmentoDaResposta']['curso'] | null;
};
export type ItemDaAgenda = Esquemas['ItemDaAgenda'];
export type ConflitoPotencial = Esquemas['ConflitoPotencial'];
export type Nivel = Comunicado['nivel'];
export type Status = Comunicado['status'];
export type DashboardDoAluno = Esquemas['DashboardDoAluno'];
export type DashboardDaGestao = Esquemas['DashboardDaGestao'];
export type DashboardDoSuperAdmin = Esquemas['DashboardDoSuperAdmin'];
export type Dashboard = DashboardDoAluno | DashboardDaGestao | DashboardDoSuperAdmin;

export interface Pagina<T> {
  dados: T[];
  meta: { page: number; limite: number; total: number; totalPaginas: number };
}
export type Solicitacao = Esquemas['SolicitacaoDaResposta'];
export type SolicitacaoDetalhada = Esquemas['SolicitacaoDetalhada'];
export type StatusDaSolicitacao = Solicitacao['status'];

type ComunicadoEmConflito = Omit<Esquemas['ComunicadoEmConflito'], 'segmentos'> & {
  segmentos: Segmento[];
};
/** O contrato diz que `resolvidoPor` nunca é nulo, mas o pendente vem com null. */
export type Conflito = Omit<
  Esquemas['ConflitoDaResposta'],
  'resolvidoPor' | 'comunicadoA' | 'comunicadoB'
> & {
  resolvidoPor: Esquemas['ConflitoDaResposta']['resolvidoPor'] | null;
  comunicadoA: ComunicadoEmConflito;
  comunicadoB: ComunicadoEmConflito;
};
export type StatusDoConflito = Conflito['status'];
export type Participante = Esquemas['Participante'];
export type StatusDoParticipante = NonNullable<Participante['status']>;
export type Metricas = Esquemas['MetricasDoComunicado'];
export type Curso = Esquemas['CursoDaResposta'];
export type Serie = NonNullable<Segmento['serie']>;
export type Turno = NonNullable<Segmento['turno']>;
export type UsuarioResumido = Esquemas['UsuarioResumido'];
export type UsuarioDetalhado = Esquemas['UsuarioDetalhado'];
export type MatriculaDoAluno = Esquemas['MatriculaDoAluno'];
export type UsuarioCriado = Esquemas['UsuarioCriado'];
export type ResultadoDaImportacao = Esquemas['ResultadoDaImportacao'];
export type EntregaPendente = Esquemas['EntregaPendenteDaFila'];
export type ItemDeAgendaAuditado = Esquemas['ItemDeAgendaAuditado'];
export type AnoLetivo = Esquemas['AnoLetivoDaResposta'];
/** O contrato diz que `ator` nunca é nulo, mas login falho e a rotina não têm ator. */
export type LogDeAuditoria = Omit<Esquemas['LogDeAuditoria'], 'ator' | 'payloadAntes' | 'payloadDepois'> & {
  ator: Esquemas['LogDeAuditoria']['ator'] | null;
  payloadAntes: Record<string, unknown> | null;
  payloadDepois: Record<string, unknown> | null;
};
