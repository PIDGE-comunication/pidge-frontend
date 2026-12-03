'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import estilos from '@/componentes/formulario/formulario.module.css';
import { BotaoPrincipal, Campo, ErroGeral, PaginaDeAcesso } from '@/componentes/formulario/formulario';
import { api, ErroDaApi } from '@/lib/api';

/**
 * Destino do link de redefinição (§8). Hoje ninguém o recebe, porque não há
 * e-mail (§10, item 3); a página existe para quando houver.
 */
export default function RedefinirSenha() {
  const { token } = useParams<{ token: string }>();
  const [ocupado, setOcupado] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<string, string[]>>({});

  async function aoEnviar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novaSenha = String(dados.get('novaSenha'));
    setErro(null);
    setCampos({});
    if (novaSenha !== dados.get('confirmacao')) {
      return setCampos({ confirmacao: ['As senhas não são iguais.'] });
    }

    setOcupado(true);
    try {
      await api('/auth/senha/redefinir', {
        metodo: 'POST',
        corpo: { token, novaSenha },
        publica: true,
      });
      setPronto(true);
    } catch (motivo) {
      if (!(motivo instanceof ErroDaApi)) setErro('Algo deu errado. Tente de novo.');
      else {
        setCampos(motivo.campos);
        // Token vencido ou já usado: o campo não está na tela, a mensagem vai no geral.
        if (Object.keys(motivo.campos).length === 0 || motivo.campos.token !== undefined) {
          setErro(motivo.message);
        }
      }
    } finally {
      setOcupado(false);
    }
  }

  if (pronto) {
    return (
      <PaginaDeAcesso titulo="Senha trocada">
        <p>Use a senha nova para entrar.</p>
        <Link href="/login" className={estilos.link}>
          Ir para o login
        </Link>
      </PaginaDeAcesso>
    );
  }

  return (
    <PaginaDeAcesso titulo="Nova senha">
      <form onSubmit={(evento) => void aoEnviar(evento)}>
        <Campo
          id="novaSenha"
          rotulo="Nova senha (ao menos 8 caracteres)"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          erros={campos.novaSenha}
        />
        <Campo
          id="confirmacao"
          rotulo="Repita a nova senha"
          type="password"
          autoComplete="new-password"
          required
          erros={campos.confirmacao}
        />
        <ErroGeral mensagem={erro} />
        <BotaoPrincipal ocupado={ocupado}>Salvar senha</BotaoPrincipal>
        <Link href="/esqueci-senha" className={estilos.link}>
          O link venceu? Peça de novo
        </Link>
      </form>
    </PaginaDeAcesso>
  );
}
