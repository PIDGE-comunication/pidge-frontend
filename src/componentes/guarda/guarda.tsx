'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Aviso } from '@/componentes/aviso/aviso';
import { paginaDeEntrada, useSessao } from '@/lib/sessao';
import type { Papel } from '@/lib/tipos';

/**
 * Só mostra a página a quem tem o papel. É conforto de navegação: quem protege
 * os dados é a API, que confere o papel em toda rota.
 */
export function Guarda({ papeis, children }: { papeis: Papel[]; children: ReactNode }) {
  const { estado, tentarDeNovo } = useSessao();
  const router = useRouter();

  let destino: string | null = null;
  if (estado.fase === 'fora') destino = '/login';
  if (estado.fase === 'dentro') {
    const { usuario } = estado.eu;
    if (usuario.precisaTrocarSenha || !papeis.includes(usuario.papel)) {
      destino = paginaDeEntrada(estado.eu);
    }
  }

  useEffect(() => {
    if (destino !== null) router.replace(destino);
  }, [destino, router]);

  if (estado.fase === 'erro') {
    return (
      <Aviso titulo="Não foi possível carregar">
        <p role="alert">{estado.mensagem}</p>
        <button type="button" onClick={tentarDeNovo}>
          Tentar de novo
        </button>
      </Aviso>
    );
  }
  if (estado.fase === 'carregando' || destino !== null) return <Aviso titulo="Carregando…" />;
  return children;
}
