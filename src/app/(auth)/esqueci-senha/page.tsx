'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import estilos from '@/componentes/formulario/formulario.module.css';
import { BotaoPrincipal, Campo, ErroGeral, PaginaDeAcesso } from '@/componentes/formulario/formulario';
import { api, ErroDaApi } from '@/lib/api';

/**
 * Não há e-mail (§10, item 3): o pedido cai na fila do Super Admin, que entrega
 * uma senha provisória em mãos. A API responde 202 exista a conta ou não.
 */
export default function EsqueciSenha() {
  const [ocupado, setOcupado] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<string, string[]>>({});

  async function aoEnviar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const identificador = String(new FormData(evento.currentTarget).get('identificador')).trim();
    setOcupado(true);
    setErro(null);
    setCampos({});
    try {
      await api('/auth/senha/esqueci', { metodo: 'POST', corpo: { identificador }, publica: true });
      setEnviado(true);
    } catch (motivo) {
      if (!(motivo instanceof ErroDaApi)) setErro('Algo deu errado. Tente de novo.');
      else {
        setCampos(motivo.campos);
        if (Object.keys(motivo.campos).length === 0) setErro(motivo.message);
      }
    } finally {
      setOcupado(false);
    }
  }

  if (enviado) {
    return (
      <PaginaDeAcesso titulo="Pedido registrado">
        <p>
          Se a conta existir, o pedido chegou à secretaria. Procure-a para receber uma senha
          provisória: ela é entregue em mãos, e não por e-mail.
        </p>
        <Link href="/login" className={estilos.link}>
          Voltar para o login
        </Link>
      </PaginaDeAcesso>
    );
  }

  return (
    <PaginaDeAcesso titulo="Esqueci a senha">
      <form onSubmit={(evento) => void aoEnviar(evento)}>
        <p>
          Informe a matrícula ou o e-mail com que você entra. A secretaria recebe o pedido e entrega
          uma senha provisória em mãos.
        </p>
        <Campo
          id="identificador"
          rotulo="Matrícula ou e-mail"
          autoComplete="username"
          autoCapitalize="none"
          required
          erros={campos.identificador}
        />
        <ErroGeral mensagem={erro} />
        <BotaoPrincipal ocupado={ocupado}>Pedir nova senha</BotaoPrincipal>
        <Link href="/login" className={estilos.link}>
          Voltar para o login
        </Link>
      </form>
    </PaginaDeAcesso>
  );
}
