# PIDGE — Plataforma Integrada de Divulgação e Gestão Escolar

> **Repositório do frontend (interface web).** A API está em
> [`pidge-backend`](https://github.com/PIDGE-comunication/pidge-backend).

| | |
|---|---|
| 🌐 **Aplicação online** | **https://pidge-ecru.vercel.app** |
| 🖥️ **Repositório do frontend** | https://github.com/PIDGE-comunication/pidge-frontend |
| 💻 **Repositório da API** | https://github.com/PIDGE-comunication/pidge-backend |
| 📰 **Página de apresentação** | https://pidge-comunication.github.io/landing-page/ |

---

## Sumário

1. [Nome do projeto](#1-nome-do-projeto)
2. [Integrantes](#2-integrantes)
3. [Descrição do projeto](#3-descrição-do-projeto)
4. [Objetivos](#4-objetivos)
5. [Metodologia](#5-metodologia)
6. [Tecnologias utilizadas](#6-tecnologias-utilizadas)
7. [Aplicação online e ambiente de implementação](#7-aplicação-online-e-ambiente-de-implementação)
8. [Telas e funcionalidades](#8-telas-e-funcionalidades)
9. [Para desenvolvedores](#9-para-desenvolvedores)

---

## 1. Nome do projeto

**PIDGE — Plataforma Integrada de Divulgação e Gestão Escolar**

Sistema web de comunicados e agenda escolar desenvolvido para a **Etec Bento
Quirino** no Projeto Integrador.

## 2. Integrantes

| Nome completo | RM |
|---|---|
| Jônatas Gandra | 20240015 |
| Arthur Dombroski | 20240008 |

## 3. Descrição do projeto

A Etec Bento Quirino oferece ensino médio integrado ao técnico, com vários
cursos, séries e turnos. Cada comunicado da escola diz respeito a uma parte
diferente dela: um simulado só para o 3º ano da tarde, uma reunião só para um
curso, um aviso para a escola inteira. Nesse cenário, levantamos as seguintes
necessidades:

- **Direcionar cada comunicado** apenas ao público que ele afeta, sem que todos
  os alunos recebam tudo.
- **Saber quem foi atingido:** quem leu, quem vai participar e quem justificou
  a ausência num evento obrigatório.
- **Evitar choques de agenda:** dois eventos marcados no mesmo horário para a
  mesma turma.
- **Dar voz ao grêmio estudantil com responsabilidade:** o grêmio pode divulgar,
  mas a publicação passa pela aprovação da gestão.
- **Funcionar sem e-mail para o aluno.** A escola não tem caixa postal para dar
  aos alunos, e o e-mail institucional não pode ser usado para envio
  automático. Por isso o aluno entra com o **RM**, e as senhas são entregues em
  mãos pela secretaria.

O **PIDGE** atende a essas necessidades. A gestão publica comunicados para
segmentos da escola (curso × série × turno). Cada aluno vê só o que é dele num
mural, e os eventos entram numa **agenda pessoal**. O sistema detecta conflitos
de horário, controla a aprovação das publicações do grêmio e gera relatórios de
participação. Não há cadastro público: todas as contas são criadas pela
secretaria.

Este repositório é a **interface web**: o que alunos, professores, grêmio e
secretaria usam no navegador, no computador ou no celular.

### Papéis

| Papel | Quem é | O que faz |
|---|---|---|
| **Super Admin** | Secretaria / direção | Contas, cursos, ano letivo, aprovação do grêmio, auditoria |
| **Admin** | Coordenação / professores | Cria e publica comunicados diretamente |
| **Grêmio** | Grêmio estudantil | Cria comunicados; publica após aprovação do Super Admin |
| **Aluno** | Estudante | Lê o mural, monta a agenda, confirma ou justifica ausência |

## 4. Objetivos

**Objetivo geral:** centralizar a comunicação da escola com os alunos numa
plataforma única, direcionada e rastreável.

**Objetivos específicos e resultados esperados:**

- Fazer cada comunicado chegar **só ao público certo**, segmentado por curso,
  série e turno.
- Transformar avisos com data em **itens de agenda** do aluno. Eventos
  obrigatórios entram sozinhos, e a ausência exige justificativa.
- **Prevenir conflitos de horário** antes da publicação, mostrando quantos
  alunos seriam afetados.
- Dar à gestão **dados de participação**: quem leu, confirmou ou dispensou,
  com exportação em CSV e XLSX.
- Garantir **governança**: aprovação das publicações do grêmio e registro de
  auditoria das ações sensíveis.
- Ser **viável para a realidade da escola**: sem depender de e-mail, com login
  por RM, importação de alunos em lote e virada de ano letivo.
- Oferecer uma **interface simples e com identidade própria**, que funcione bem
  no celular do aluno e no computador da secretaria.

## 5. Metodologia

O desenvolvimento seguiu etapas incrementais. Cada etapa só começava depois de
a anterior estar testada.

| Período | Etapa | O que foi feito |
|---|---|---|
| mai–jun/2026 | **Levantamento e protótipo** | Identificação das necessidades da escola e protótipo navegável das telas, com dados simulados, para validar a ideia. |
| ago–set/2026 | **Identidade visual** | Logotipo, paleta laranja e estética de jornal. Landing page publicada no GitHub Pages. |
| ago/2026 | **Especificação** | Documento de domínio e API: papéis, regras de negócio, modelo de dados, rotas, matriz de permissões e mapa de telas. Os pontos em aberto foram decididos com o responsável pelo projeto e registrados com data. |
| ago–nov/2026 | **Backend em 11 etapas** | Banco, autenticação, usuários, comunicados, agenda, anexos, conflitos, aprovação do grêmio, notificações, auditoria, relatórios e regras para o uso real, cada etapa com testes. |
| dez/2026 | **Produção e contrato** | Segurança, Docker, HTTPS, backup, e o contrato OpenAPI gerado do código da API. |
| dez/2026 | **Frontend** | Todas as telas, construídas sobre os tipos TypeScript gerados do contrato da API. Uma mudança na API que quebre o front aparece na compilação, não para o usuário. |
| dez/2026 | **Implantação** | Ensaio completo numa instalação zerada (03/12/2026) e publicação. |

**Práticas adotadas:**

- **Especificação como fonte da verdade.** Regra de negócio que não estivesse
  documentada era levada ao responsável pelo projeto, e não inventada.
- **Git e GitHub:** uma branch por tarefa, entrega via *pull request*.
- **Testes automatizados:** 586 testes unitários e testes end-to-end na API,
  e 60 testes no frontend (Vitest).
- **Contrato tipado** entre front e API (OpenAPI → TypeScript).
- **Desenvolvimento assistido por IA com regras explícitas** (ver
  [6.3](#63-inteligência-artificial)).

## 6. Tecnologias utilizadas

### 6.1 Visão geral

| Camada | Tecnologia |
|---|---|
| Linguagem | **TypeScript** (modo `strict`) no frontend e no backend |
| Frontend | **Next.js 16** (App Router) + **React 19** |
| Estilo | **CSS Modules** + **Tailwind CSS 4** |
| Conteúdo | Markdown nos comunicados (`react-markdown`) |
| Contrato | Tipos gerados do OpenAPI da API (`openapi-typescript`) |
| API | **NestJS 11** sobre **Node.js 24** |
| Banco de dados | **PostgreSQL 16**, com **Prisma 6** |
| Testes | Vitest (frontend), Jest + Supertest (API) |
| Infraestrutura | Docker, Docker Compose e Caddy 2 (HTTPS automático) |
| Versionamento | Git + GitHub (organização `PIDGE-comunication`) |

**Identidade visual:** estética de jornal escolar, com Playfair Display nos
títulos, Liberation Sans no corpo e laranja `#E8620A` / `#F97316`.

### 6.2 Banco de dados

O banco é **PostgreSQL 16**, um banco relacional, acessado pela API através do
**Prisma ORM**, com migrações versionadas. O frontend **não acessa o banco
diretamente**: tudo passa pela API, que aplica as permissões de cada papel.

Escolhemos o PostgreSQL pela integridade referencial, pelas transações e pelo
SQL expressivo: a detecção de conflitos cruza intervalos de horário e
segmentos diretamente no banco. As principais tabelas são:

- `usuario` e `perfil_aluno` (histórico de matrícula por ano letivo)
- `curso` e `ano_letivo`
- `comunicado` e `segmento_alvo` (o público de cada comunicado)
- `item_agenda` (a agenda de cada aluno)
- `conflito` e `solicitacao_autorizacao`
- `anexo`, `notificacao` e `log_auditoria`

Datas são gravadas em UTC e exibidas no fuso da escola. Há backup diário do
banco junto com os anexos. O detalhamento de cada tabela está no
[README da API](https://github.com/PIDGE-comunication/pidge-backend#62-banco-de-dados).

### 6.3 Inteligência Artificial

| Ferramenta | Como foi usada |
|---|---|
| **Claude Code** (Anthropic) | Assistente de programação usado na implementação do backend e do frontend, na escrita de testes, na revisão de código e na documentação. |
| **Codex** (OpenAI) | Agente de programação usado como apoio no desenvolvimento, seguindo as mesmas regras e a mesma especificação. A especificação foi escrita para ser lida pelos dois agentes. |

O uso de IA seguiu regras escritas no repositório da API (`CLAUDE.md`), lidas
em toda sessão:

- **Não inventar regra de negócio.** Se a especificação não cobre um caso, a
  IA para e pergunta.
- Não alterar o esquema do banco nem instalar dependências sem justificar.
- **Rodar os testes e o build antes de declarar uma tarefa pronta.**
- Seguir as convenções do projeto (CSS só em `.module.css`, nomes do domínio
  em português).

Toda entrega passou por *pull request* no GitHub.

**A aplicação em si não usa IA em execução.** Nenhum dado de aluno é enviado
a serviços de IA.

## 7. Aplicação online e ambiente de implementação

### 7.1 Acesso

| | |
|---|---|
| **Link** | **https://pidge-ecru.vercel.app** |

**Contas para avaliação:** as credenciais de cada papel (Super Admin, Admin,
Grêmio e Aluno) foram **enviadas junto com a entrega da atividade** e não ficam
neste README. O repositório é público, e uma senha publicada aqui daria acesso
ao sistema a qualquer pessoa.

> ⏳ **Primeiro acesso pode demorar cerca de 1 minuto.** A API e o banco estão
> em planos gratuitos, que hibernam quando ficam sem uso. Depois que acordam,
> as respostas são imediatas.

Para rodar localmente, use as contas do seed da API (seção "Contas do seed" no
README do `pidge-backend`).

### 7.2 Plataforma de hospedagem (deploy)

| Parte | Serviço | Plano |
|---|---|---|
| Frontend (interface web) | **Vercel** | Hobby (gratuito) |
| API (backend) | **Render**, Web Service com Docker | Free |
| Banco de dados | **Neon**, PostgreSQL gerenciado (AWS `us-east-1`) | Free |

O deploy é contínuo: cada merge na branch `main` do GitHub publica sozinho, na
Vercel (frontend) e no Render (API). No plano gratuito o Render não roda
comando antes do deploy, então as migrações do banco são aplicadas à parte,
antes do merge que as traz.

O passo a passo está no [`docs/implantacao-render.md`](https://github.com/PIDGE-comunication/pidge-backend/blob/main/docs/implantacao-render.md)
da API, seção "Plano gratuito". Na Vercel, a variável `API_URL` aponta para o endereço da API no
Render, e o `next.config.ts` repassa `/api` para lá.

### 7.3 Tecnologias e linguagens da implementação

- **TypeScript + React (TSX)** — telas e lógica do frontend
- **CSS** (CSS Modules + Tailwind CSS) — estilo
- **TypeScript (NestJS)** — API
- **SQL / PostgreSQL** — banco de dados
- **Dockerfile / YAML** — imagens e configuração de implantação

### 7.4 Ambiente de execução e infraestrutura

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| V[Vercel<br/>Frontend Next.js]
    V -->|/api/* repassado| R[Render<br/>API NestJS em Docker<br/>Node.js 24]
    R -->|SSL| N[(Neon<br/>PostgreSQL)]
    R --> F[(Anexos em disco)]
```

- **Frontend:** Next.js na infraestrutura da Vercel. As chamadas a `/api` são
  repassadas pela própria Vercel para a API no Render, então o navegador só
  fala com um endereço e o cookie de sessão (HttpOnly, Secure, SameSite) fica
  restrito ao site.
- **API:** contêiner **Docker** (`node:24-bookworm-slim`, Node.js 24) no
  Render, numa instância só, com verificação de saúde em `/api/v1/saude`. A
  mesma API roda a rotina de manutenção de hora em hora (fim da exibição dos
  comunicados, limpeza e retenção).
- **Banco:** PostgreSQL no Neon, com conexão cifrada (SSL). A estrutura é
  versionada pelas migrações do Prisma.
- **Anexos:** gravados no disco do contêiner da API. No plano gratuito do
  Render esse disco **não é persistente**: um novo deploy ou reinício apaga os
  arquivos (o registro no banco fica). Para uso contínuo, o Render pago com
  disco persistente resolve, sem mudar código.
- **Alternativa:** o projeto também sobe inteiro numa VPS com Docker Compose e
  Caddy (HTTPS automático), com backup diário de banco e anexos.

### 7.5 Serviços externos e integrações

- **API do PIDGE** ([`pidge-backend`](https://github.com/PIDGE-comunication/pidge-backend)):
  o frontend depende dela para tudo.
- **Vercel, Render e Neon:** hospedagem do frontend, da API e do banco, nos
  planos gratuitos.
- **GitHub:** código-fonte, deploy automático a cada merge na `main` e página
  de apresentação (GitHub Pages).
- **Google Fonts:** a fonte Playfair Display é baixada no *build* e servida
  pela própria aplicação, sem depender do Google em tempo de execução.

A aplicação **não depende de serviços pagos nem de APIs de terceiros**: sem
provedor de e-mail, sem SMS e sem serviço de IA.

## 8. Telas e funcionalidades

| Área | Telas |
|---|---|
| **Pública** | Página inicial de apresentação |
| **Acesso** | Login (e-mail ou RM), primeiro acesso com troca de senha obrigatória, "esqueci a senha" (vai para a fila da secretaria) e redefinir senha |
| **Aluno** | `/inicio` com próximos eventos e não lidos · `/comunicados` filtrado pela turma, com marcar na agenda e dispensar com justificativa · `/agenda` em mês, semana e lista, com exportação `.ics` |
| **Gestão** (Admin e Grêmio) | `/painel` com indicadores · `/comunicados` para criar, editar e publicar, ou pedir autorização, no caso do grêmio, com prévia do público e aviso de conflito · `/comunicados/:id/participantes` com métricas e exportação CSV/XLSX · `/conflitos` |
| **Super Admin** | `/autorizacoes` para aprovar ou recusar o grêmio · `/usuarios` com lista, novo, importação em lote, detalhe e fila de senhas a entregar · `/cursos` com anos letivos · `/auditoria` |
| **Todos** | `/notificacoes`, com contador atualizado a cada 60 segundos |

---

## 9. Para desenvolvedores

Next.js (App Router) + TypeScript. A API mora em `pidge-backend` e precisa
estar no ar (veja o README de lá).

```bash
pnpm install
pnpm dev          # http://localhost:3000, com a API em :3333 (API_URL muda)
pnpm tipos
pnpm test
pnpm build
```

Contas para testar localmente: as do seed da API (seção "Contas do seed" no
README do `pidge-backend`).

### Produção

Dois caminhos, ambos descritos no `pidge-backend`:

- **VPS** (`docs/implantacao.md` de lá): o `docker-compose.producao.yml`
  constrói este `Dockerfile` (clone os dois repositórios lado a lado) e põe o
  Next atrás do mesmo Caddy da API, no mesmo domínio. O build usa
  `output: 'standalone'`; sem `API_URL` não há rewrite de `/api`, quem separa é
  o Caddy.
- **Vercel**, com a API no Render (`docs/implantacao-render.md` de lá): o
  projeto da Vercel define `API_URL` com o endereço do Render, e o
  `next.config.ts` repassa `/api` para lá. A variável é lida no build: mudou,
  refaça o deploy.

### Contrato

`docs/openapi.json` é cópia do gerado em `pidge-backend` (`pnpm openapi:gerar`).
Depois de copiar a versão nova, rode `pnpm contrato`: os tipos de
`src/lib/contrato.d.ts` mudam e o que quebrou aparece em `pnpm tipos`.

### O que saber antes de mexer

- **Toda chamada passa por `src/lib/api.ts`.** O access token vive só em memória, e
  a renovação é uma por vez, inclusive entre abas: refresh token reusado revoga
  todas as sessões do usuário.
- **Sem `middleware.ts`.** O cookie de refresh só vai para `/api/v1/auth`. Quem
  protege a página é o `Guarda`; quem protege os dados é a API.
- **Grupos não entram na URL.** `(aluno)/comunicados` e `(gestao)/comunicados`
  seriam a mesma rota e o Next recusa. Uma página só decide pelo papel: é o caso
  de `/painel` e de `/comunicados`, que fica em `(comum)`.
- **Datas** chegam em UTC e são mostradas no fuso da escola (`src/lib/formato.ts`).
- **CSS** só em `.module.css` e `globals.css`.

### Pronto

Todas as rotas da §8 da especificação:

- **Acesso:** login, primeiro acesso, esqueci a senha (vai para a fila do Super
  Admin, §10 item 3) e redefinir senha.
- **Aluno:** `/inicio`, `/comunicados` com marcar e dispensar, e `/agenda` em
  mês, semana e lista, com o `.ics`.
- **Gestão:** `/painel`, `/comunicados` (criar, editar, publicar, pedir
  autorização), `/comunicados/:id/participantes` com métricas e exportação, e
  `/conflitos`.
- **Super Admin:** `/autorizacoes`, `/usuarios` (lista, novo, importar, detalhe
  e a fila de senhas a entregar), `/cursos` com os anos letivos e
  `/auditoria`.
- `/notificacoes` para todos.

`src/componentes/lista` tem as peças das telas de lista (abas, paginação,
filtros, tabela, formulário); `src/lib/filtros.ts` lê filtros da URL.
`src/componentes/landing` tem a página inicial de apresentação.
