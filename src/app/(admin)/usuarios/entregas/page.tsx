'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { SenhaParaEntregar } from '@/componentes/credencial/credencial';
import { lerPagina, lista, Paginacao } from '@/componentes/lista/lista';
import { Espera } from '@/componentes/painel/painel';
import { api } from '@/lib/api';
import { formatarMomento } from '@/lib/formato';
import { PAPEIS } from '@/lib/rotulos';
import type { EntregaPendente, Pagina } from '@/lib/tipos';
import { useAcao } from '@/lib/use-acao';
import { useConsulta } from '@/lib/use-consulta';

export default function Entregas() {
  return (
    <Suspense fallback={<p role="status">Carregando…</p>}>
      <Fila />
    </Suspense>
  );
}

const TIPOS: Record<EntregaPendente['tipo'], string> = {
  SENHA_PROVISORIA: 'Conta nova, ainda sem senha',
  REDEFINICAO_DE_SENHA: 'Pediu uma senha nova',
};

/**
 * Não há e-mail (§10, item 3): quem foi importado ou esqueceu a senha espera
 * aqui. Gerar a senha fecha a pendência; a senha aparece uma vez, para
 * entregar em mãos.
 */
function Fila() {
  const page = lerPagina(useSearchParams().get('page'));
  const { dados, erro, recarregar } = useConsulta<Pagina<EntregaPendente>>(
    `/usuarios/entregas-pendentes?ordem=asc&page=${page}`,
  );
  const { ocupado, erro: erroDaAcao, executar } = useAcao();
  const [entregue, setEntregue] = useState<{ nome: string; login: string | null; senha: string } | null>(
    null,
  );

  function gerar(entrega: EntregaPendente): void {
    setEntregue(null);
    void executar(async () => {
      const { senhaProvisoria } = await api<{ senhaProvisoria: string }>(
        `/usuarios/${entrega.usuario.id}/resetar-senha`,
        { metodo: 'POST' },
      );
      setEntregue({
        nome: entrega.usuario.nome,
        login: entrega.usuario.matricula ?? entrega.usuario.email,
        senha: senhaProvisoria,
      });
      recarregar();
    });
  }

  function concluir(entrega: EntregaPendente): void {
    setEntregue(null);
    void executar(async () => {
      await api(`/usuarios/entregas-pendentes/${entrega.id}/concluir`, { metodo: 'POST' });
      recarregar();
    });
  }

  return (
    <>
      <Link href="/usuarios" className={lista.link}>
        Usuários
      </Link>
      <h1 className="text-4xl">Senhas a entregar</h1>
      <p className={lista.explicacao}>
        Contas importadas e pedidos de &quot;esqueci a senha&quot;, do mais antigo para o mais novo.
        Gere a senha com a pessoa por perto: ela aparece uma vez só.
      </p>
      {entregue !== null && <SenhaParaEntregar {...entregue} />}
      {erroDaAcao !== null && (
        <p role="alert" className={lista.erro}>
          {erroDaAcao}
        </p>
      )}
      {dados === null ? (
        <Espera erro={erro} recarregar={recarregar} />
      ) : dados.dados.length === 0 ? (
        <p className={lista.vazio}>Ninguém esperando senha.</p>
      ) : (
        <>
          <ul>
            {dados.dados.map((entrega) => (
              <li key={entrega.id} className={lista.item}>
                <span className={lista.linhaFina}>
                  {TIPOS[entrega.tipo]} · desde {formatarMomento(entrega.criadoEm)}
                </span>
                <Link href={`/usuarios/${entrega.usuario.id}`} className={lista.titulo}>
                  {entrega.usuario.nome}
                </Link>
                <span className={lista.detalhe}>
                  {PAPEIS[entrega.usuario.papel]} · entra com{' '}
                  {entrega.usuario.matricula ?? entrega.usuario.email ?? '—'}
                </span>
                <div className={lista.acoes}>
                  <button
                    type="button"
                    className={lista.principal}
                    disabled={ocupado}
                    onClick={() => gerar(entrega)}
                  >
                    Gerar senha
                  </button>
                  <button type="button" disabled={ocupado} onClick={() => concluir(entrega)}>
                    Já resolvido
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Paginacao
            page={page}
            totalPaginas={dados.meta.totalPaginas}
            href={(n) => (n === 1 ? '/usuarios/entregas' : `/usuarios/entregas?page=${n}`)}
          />
        </>
      )}
    </>
  );
}
