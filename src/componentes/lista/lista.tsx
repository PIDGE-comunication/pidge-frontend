import Link from 'next/link';
import type { ReactNode } from 'react';

import estilos from './lista.module.css';

export { estilos as lista };

/** Abas que são links: a escolha mora na URL e sobrevive ao recarregar. */
export function Abas({
  rotulo,
  abas,
}: {
  rotulo: string;
  abas: Array<{ href: string; texto: string; atual: boolean }>;
}) {
  return (
    <nav className={estilos.abas} aria-label={rotulo}>
      {abas.map((aba) => (
        <Link key={aba.href} href={aba.href} aria-current={aba.atual ? 'page' : undefined}>
          {aba.texto}
        </Link>
      ))}
    </nav>
  );
}

export function Paginacao({
  page,
  totalPaginas,
  href,
}: {
  page: number;
  totalPaginas: number;
  href: (page: number) => string;
}) {
  if (totalPaginas <= 1 && page === 1) return null;
  return (
    <nav className={estilos.paginacao} aria-label="Páginas">
      {page > 1 && <Link href={href(Math.min(page - 1, Math.max(totalPaginas, 1)))}>Anterior</Link>}
      <span>
        Página {page} de {Math.max(totalPaginas, 1)}
      </span>
      {page < totalPaginas && <Link href={href(page + 1)}>Próxima</Link>}
    </nav>
  );
}

/** `page` da URL: inteiro a partir de 1, senão 1. */
export function lerPagina(texto: string | null): number {
  const numero = Number(texto);
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : 1;
}

/** Monta `caminho?a=1&b=2`, sem os parâmetros vazios. */
export function comParametros(caminho: string, params: Record<string, string | number | undefined>): string {
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== '') busca.set(chave, String(valor));
  }
  const texto = busca.toString();
  return texto === '' ? caminho : `${caminho}?${texto}`;
}

/** `<select>` de filtro: vazio é "todos". */
export function Selecao({
  nome,
  rotulo,
  valor,
  opcoes,
  todos = 'Todos',
}: {
  nome: string;
  rotulo: string;
  valor: string;
  opcoes: Readonly<Record<string, string>>;
  todos?: string;
}) {
  return (
    <label>
      {rotulo}
      <select name={nome} defaultValue={valor}>
        <option value="">{todos}</option>
        {Object.entries(opcoes).map(([chave, texto]) => (
          <option key={chave} value={chave}>
            {texto}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Rótulo, controle e as mensagens da API para o campo. */
export function CampoDaPagina({
  rotulo,
  ajuda,
  erros,
  children,
}: {
  rotulo: string;
  ajuda?: string;
  erros?: string[];
  children: ReactNode;
}) {
  return (
    <label className={estilos.campo}>
      <span>{rotulo}</span>
      {children}
      {ajuda !== undefined && <small>{ajuda}</small>}
      {erros !== undefined && erros.length > 0 && (
        <small role="alert" className={estilos.erro}>
          {erros.join(' ')}
        </small>
      )}
    </label>
  );
}
