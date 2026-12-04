'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { BotaoPrincipal, Campo, ErroGeral, PaginaDeAcesso } from '@/componentes/formulario/formulario';
import { api, ErroDaApi } from '@/lib/api';
import { paginaInicial, useSessao } from '@/lib/sessao';

export default function PrimeiroAcesso() {
  const { estado, entrar, esquecer } = useSessao();
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<string, string[]>>({});

  const pendente = estado.fase === 'dentro' && estado.eu.usuario.precisaTrocarSenha;
  // Sem troca pendente não há o que fazer aqui. A raiz é a landing page: quem
  // entrou vai à própria página inicial, e quem não entrou, ao login.
  let destino: string | null = null;
  if (estado.fase === 'dentro' && !pendente) destino = paginaInicial(estado.eu.usuario.papel);
  if (estado.fase === 'fora' || estado.fase === 'erro') destino = '/login';
  useEffect(() => {
    if (destino !== null) router.replace(destino);
  }, [destino, router]);

  if (estado.fase !== 'dentro' || !pendente) return null;
  const { usuario } = estado.eu;
  const identificador = usuario.matricula ?? usuario.email ?? '';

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
      await api('/auth/trocar-senha', {
        metodo: 'POST',
        corpo: { senhaAtual: String(dados.get('senhaAtual')), novaSenha },
      });
    } catch (motivo) {
      setOcupado(false);
      if (!(motivo instanceof ErroDaApi)) return setErro('Algo deu errado. Tente de novo.');
      if (motivo.codigo === 'CREDENCIAIS_INVALIDAS') {
        return setCampos({ senhaAtual: ['A senha provisória está incorreta.'] });
      }
      setCampos(motivo.campos);
      if (Object.keys(motivo.campos).length === 0) setErro(motivo.message);
      return;
    }

    // A troca derruba todas as sessões, inclusive esta: entra com a senha nova.
    try {
      await entrar(identificador, novaSenha);
    } catch {
      esquecer();
    }
  }

  return (
    <PaginaDeAcesso titulo="Crie sua senha">
      <form onSubmit={(evento) => void aoEnviar(evento)}>
        <input type="hidden" name="username" autoComplete="username" value={identificador} readOnly />
        <Campo
          id="senhaAtual"
          rotulo="Senha provisória"
          type="password"
          autoComplete="current-password"
          required
          erros={campos.senhaAtual}
        />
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
        <BotaoPrincipal ocupado={ocupado}>Salvar e entrar</BotaoPrincipal>
      </form>
    </PaginaDeAcesso>
  );
}
