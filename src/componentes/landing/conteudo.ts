/**
 * Conteúdo da landing page — recorte enxuto do Documento de Projeto v1.1.
 * Veio do repositório `landing-page`; para mudar um texto, mude aqui.
 */

export const PROJETO = {
  sigla: 'PIDGE',
  nome: 'Plataforma Integrada de Divulgação e Gestão Escolar',
  versao: '1.1',
  documento: 'Documento de Projeto',
  edicao: 'Ano I',
  desenvolvedores: ['Arthur Bianchi', 'Jônatas Gandra'],
  manchete: 'A escola inteira falando a mesma língua',
  linhaFina:
    'Comunicados segmentados por curso, turno e turma, agenda integrada e alerta automático de conflitos de horário.',
} as const;

export const NAV = [
  { href: '#problema', label: 'O Problema' },
  { href: '#solucao', label: 'A Solução' },
  { href: '#turmas', label: 'Turmas' },
  { href: '#conflitos', label: 'Conflitos' },
  { href: '#caderno', label: 'Caderno' },
  { href: '#cronograma', label: 'Cronograma' },
] as const;

/* ---------------- O problema ---------------- */

export const SINTOMAS = [
  {
    titulo: 'Canal informal',
    texto: 'Aviso oficial circulando em grupo de mensagem e recado verbal.',
  },
  {
    titulo: 'Sem registro',
    texto: 'Sem histórico, não dá para saber quem avisou nem quando.',
  },
  {
    titulo: 'Prazos perdidos',
    texto: 'Provas, trabalhos e eventos esquecidos por aviso que não chegou.',
  },
  {
    titulo: 'Alcance incerto',
    texto: 'Sem segmentação, sobra para uns e falta para quem precisa.',
  },
];

/* ---------------- A solução ---------------- */

export const RECURSOS = [
  {
    titulo: 'Comunicados segmentados',
    texto: 'Cada aviso vai para o curso, o turno e a turma certos.',
  },
  {
    titulo: 'Agenda integrada',
    texto: 'O aluno marca o que importa e acompanha os prazos num só lugar.',
  },
  {
    titulo: 'Alerta de conflito',
    texto: 'O sistema avisa quando dois comunicados disputam a mesma turma.',
  },
  {
    titulo: 'Perfis de acesso',
    texto: 'Administração, coordenação, grêmio e alunos, cada um com o seu.',
  },
  {
    titulo: 'Busca e filtros',
    texto: 'Por título, data, categoria, obrigatoriedade, turma ou curso.',
  },
  {
    titulo: 'Origem rastreável',
    texto: 'Comunicado com autor identificado e registro que não se perde.',
  },
];

export const PUBLICO_ALVO = [
  {
    perfil: 'Alunos',
    texto: 'Veem apenas o que é da sua turma e do seu curso.',
  },
  {
    perfil: 'Coordenação',
    texto: 'Publica orientações, calendários e avisos oficiais.',
  },
  {
    perfil: 'Administração',
    texto: 'Comunica eventos e processos institucionais.',
  },
  { perfil: 'Grêmio', texto: 'Divulga ações e eventos para os estudantes.' },
];

/* ---------------- Cursos, turnos e turmas ---------------- */

export type Curso = {
  sigla: string;
  nome: string;
  area: string;
};

export const CURSOS = [
  {
    sigla: 'DS',
    nome: 'Desenvolvimento de Sistemas',
    area: 'Tecnologia da Informação',
  },
  { sigla: 'LOG', nome: 'Logística', area: 'Gestão e Negócios' },
  { sigla: 'ADM', nome: 'Administração', area: 'Gestão e Negócios' },
  { sigla: 'ELT', nome: 'Eletrotécnica', area: 'Indústria' },
  { sigla: 'ELN', nome: 'Eletrônica', area: 'Indústria' },
  { sigla: 'MEC', nome: 'Mecânica', area: 'Indústria' },
] as const satisfies readonly Curso[];

export const TURNOS = [
  { letra: 'M', nome: 'Manhã' },
  { letra: 'T', nome: 'Tarde' },
  { letra: 'N', nome: 'Noite' },
] as const;

export const ANOS = [1, 2, 3] as const;

/** Gera os códigos de turma de um curso: 3 anos × 3 turnos = 9 turmas. */
export function turmasDoCurso(sigla: string): string[] {
  return ANOS.flatMap((ano) => TURNOS.map((t) => `${sigla}${ano}${t.letra}`));
}

export const TOTAL_TURMAS = CURSOS.length * TURNOS.length * ANOS.length; // 54

/* ---------------- Conflito de horários ---------------- */

export const CONFLITO = {
  resumo:
    'Sempre que um comunicado é publicado ou editado, o sistema verifica se já existe outro na mesma turma ocupando o mesmo intervalo de tempo.',
  formula: 'A.inicio < B.fim   E   B.inicio < A.fim',
  formulaNota: 'Qualquer sobreposição, mesmo parcial, dispara o alerta.',
  passos: [
    {
      titulo: 'Detecta',
      texto:
        'A verificação roda sozinha ao criar, editar as datas ou reativar um comunicado.',
    },
    {
      titulo: 'Avisa',
      texto:
        'O publicador recebe um e-mail com os dois comunicados e o intervalo exato da sobreposição.',
    },
    {
      titulo: 'Sinaliza',
      texto: 'A tela mostra o alerta em âmbar — mas não bloqueia a publicação.',
    },
  ],
};

/* ---------------- Escopo (folhas do caderno) ---------------- */

export const ENTREGAS = [
  'Autenticação e controle de acesso por perfis.',
  'Painel para publicação e gerenciamento de comunicados.',
  'Listagem de comunicados ativos filtrada pela turma do aluno.',
  'Busca e filtros por título, data, categoria e obrigatoriedade.',
  'Agenda pessoal do aluno, com registro de adesão.',
  'Upload de imagem ou vídeo no comunicado.',
  'Detecção de conflito de horários, com e-mail e alerta visual.',
];

export const FORA_DO_ESCOPO = [
  'Aplicativo mobile nativo.',
  'Integração com WhatsApp, Instagram ou outros mensageiros.',
  'Notificações push em tempo real.',
  'Chat interno entre usuários.',
  'Módulo financeiro ou acadêmico completo.',
  'Suporte multilíngue nesta primeira versão.',
];

export const RESULTADOS = [
  'Menos informação perdida no caminho.',
  'Prazos e eventos acompanhados de perto.',
  'Avisos padronizados e segmentados por turma.',
  'Histórico confiável do que foi comunicado.',
  'Menos sobreposição no calendário da escola.',
];

/* ---------------- Cronograma ---------------- */

export const CRONOGRAMA = [
  {
    etapa: 1,
    atividade: 'Levantamento de requisitos e definição do escopo',
    periodo: 'Semana 1',
  },
  {
    etapa: 2,
    atividade: 'Modelagem do sistema e prototipação das telas',
    periodo: 'Semana 2',
  },
  {
    etapa: 3,
    atividade: 'Estruturação do ambiente e configuração inicial',
    periodo: 'Semana 3',
  },
  { etapa: 4, atividade: 'Desenvolvimento do backend', periodo: 'Semanas 4–5' },
  {
    etapa: 5,
    atividade: 'Modelagem e integração com o banco de dados',
    periodo: 'Semana 5',
  },
  {
    etapa: 6,
    atividade: 'Desenvolvimento do frontend',
    periodo: 'Semanas 6–7',
  },
  {
    etapa: 7,
    atividade: 'Comunicados e segmentação por turma',
    periodo: 'Semana 7',
  },
  {
    etapa: 8,
    atividade: 'Conflito de horários e notificação por e-mail',
    periodo: 'Semana 8',
  },
  { etapa: 9, atividade: 'Agenda integrada', periodo: 'Semana 8' },
  {
    etapa: 10,
    atividade: 'Controle de permissões e testes integrados',
    periodo: 'Semana 9',
  },
  {
    etapa: 11,
    atividade: 'Ajustes finais, validação e documentação',
    periodo: 'Semana 10',
  },
];

/* ---------------- Indicadores da capa ---------------- */

export const INDICADORES = [
  { valor: '6', rotulo: 'Cursos técnicos' },
  { valor: '54', rotulo: 'Turmas segmentadas' },
  { valor: '4', rotulo: 'Perfis de acesso' },
  { valor: '10', rotulo: 'Semanas de projeto' },
];
