# Pidge — Frontend

Next.js (App Router) + TypeScript. A API mora em `pidge-backend`.

```bash
pnpm install
pnpm dev          # http://localhost:3000, com a API em :3333 (API_URL muda)
pnpm tipos
pnpm test
pnpm build
```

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

Login, primeiro acesso, `/inicio` do aluno, `/painel` da gestão e do Super Admin,
e `/comunicados`: lista com filtros e detalhe com as ações de cada papel.
