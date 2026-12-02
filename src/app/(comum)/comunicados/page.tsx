'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, type FormEvent } from 'react';

import estilos from './comunicados.module.css';
import { Espera, LinhaDeComunicado } from '@/componentes/painel/painel';
import { caminhoDaApi, lerFiltros, urlDaLista, type Filtros } from '@/lib/filtros-comunicado';
import { NIVEIS, STATUS } from '@/lib/rotulos';
import { useSessao } from '@/lib/sessao';
import type { Comunicado, Pagina } from '@/lib/tipos';
import { useConsulta } from '@/lib/use-consulta';

export default function Comunicados() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Lista />
    </Suspense>
  );
}

function Lista() {
  const { estado } = useSessao();
  const params = useSearchParams();
  const gestao = estado.fase === 'dentro' && estado.eu.usuario.papel !== 'ALUNO';
  const podeCriar = estado.fase === 'dentro' && estado.eu.permissoes.criarComunicado;
  const filtros = lerFiltros(params, gestao);
  const { dados, erro, recarregar } = useConsulta<Pagina<Comunicado>>(caminhoDaApi(filtros));

  return (
    <>
      <div className={estilos.cabecalho}>
        <h1 className="text-4xl">Comunicados</h1>
        {podeCriar && (
          <Link href="/comunicados/novo" className={estilos.novo}>
            Novo comunicado
          </Link>
        )}
      </div>
      {/* A chave remonta o formulário quando a URL muda pelo voltar do navegador. */}
      <FormularioDeFiltros key={urlDaLista(filtros)} filtros={filtros} gestao={gestao} />
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : (
        <>
          <p role="status" className={estilos.total}>
            {dados.meta.total === 1 ? '1 comunicado' : `${dados.meta.total} comunicados`}
          </p>
          <ul>
            {dados.dados.map((comunicado) => (
              <LinhaDeComunicado
                key={comunicado.id}
                comunicado={comunicado}
                detalhe={
                  gestao ? `${STATUS[comunicado.status]} · ${comunicado.autor.nome}` : undefined
                }
              />
            ))}
          </ul>
          <Paginacao filtros={filtros} totalPaginas={dados.meta.totalPaginas} />
        </>
      )}
    </>
  );
}

function FormularioDeFiltros({ filtros, gestao }: { filtros: Filtros; gestao: boolean }) {
  const router = useRouter();

  function aoFiltrar(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const params = new URLSearchParams();
    for (const nome of ['busca', 'nivel', 'status', 'meus']) {
      const valor = dados.get(nome);
      if (typeof valor === 'string') params.set(nome, valor);
    }
    router.push(urlDaLista(lerFiltros(params, gestao)));
  }

  return (
    <form className={estilos.filtros} role="search" onSubmit={aoFiltrar}>
      <label className={estilos.busca}>
        Buscar
        <input name="busca" type="search" defaultValue={filtros.busca} />
      </label>
      <Selecao nome="nivel" rotulo="Nível" valor={filtros.nivel} opcoes={NIVEIS} />
      {gestao && (
        <>
          <Selecao nome="status" rotulo="Situação" valor={filtros.status} opcoes={STATUS} />
          <label className={estilos.caixa}>
            <input name="meus" type="checkbox" value="1" defaultChecked={filtros.meus} />
            Só os meus
          </label>
        </>
      )}
      <button type="submit">Filtrar</button>
      <Link href="/comunicados">Limpar</Link>
    </form>
  );
}

function Selecao({
  nome,
  rotulo,
  valor,
  opcoes,
}: {
  nome: string;
  rotulo: string;
  valor: string;
  opcoes: Record<string, string>;
}) {
  return (
    <label>
      {rotulo}
      <select name={nome} defaultValue={valor}>
        <option value="">Todos</option>
        {Object.entries(opcoes).map(([chave, texto]) => (
          <option key={chave} value={chave}>
            {texto}
          </option>
        ))}
      </select>
    </label>
  );
}

function Paginacao({ filtros, totalPaginas }: { filtros: Filtros; totalPaginas: number }) {
  const { page } = filtros;
  if (totalPaginas <= 1 && page === 1) return null;
  return (
    <nav className={estilos.paginacao} aria-label="Páginas">
      {page > 1 && (
        <Link href={urlDaLista({ ...filtros, page: Math.min(page - 1, Math.max(totalPaginas, 1)) })}>
          Anterior
        </Link>
      )}
      <span>
        Página {page} de {totalPaginas}
      </span>
      {page < totalPaginas && <Link href={urlDaLista({ ...filtros, page: page + 1 })}>Próxima</Link>}
    </nav>
  );
}
