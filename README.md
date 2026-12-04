# Pidge — Frontend

Next.js (App Router) + TypeScript. A API mora em `pidge-backend`.

```bash
pnpm install
pnpm dev          # http://localhost:3000, com a API em :3333 (API_URL muda)
pnpm tipos
pnpm test
pnpm build
```

## Produção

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

## Contrato

`docs/openapi.json` é cópia do gerado em `pidge-backend` (`pnpm openapi:gerar`).
Depois de copiar a versão nova, rode `pnpm contrato`: os tipos de
`src/lib/contrato.d.ts` mudam e o que quebrou aparece em `pnpm tipos`.

## O que saber antes de mexer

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

## Pronto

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
