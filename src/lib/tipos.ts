import type { components } from './contrato';

type Esquemas = components['schemas'];

export type Usuario = Esquemas['UsuarioDaResposta'];
export type Papel = Usuario['papel'];
export type RespostaDeLogin = Esquemas['RespostaDeLogin'];
export type RespostaDeEu = Esquemas['RespostaDeEu'];
export type Nivel = Esquemas['ComunicadoResumido']['nivel'];
export type DashboardDoAluno = Esquemas['DashboardDoAluno'];
export type DashboardDaGestao = Esquemas['DashboardDaGestao'];
export type DashboardDoSuperAdmin = Esquemas['DashboardDoSuperAdmin'];
export type Dashboard = DashboardDoAluno | DashboardDaGestao | DashboardDoSuperAdmin;
