'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import estilos from '@/componentes/formulario/formulario.module.css';
import { BotaoPrincipal, Campo, ErroGeral, PaginaDeAcesso } from '@/componentes/formulario/formulario';
import { ErroDaApi } from '@/lib/api';
import { paginaDeEntrada, useSessao } from '@/lib/sessao';

export default function Login() {
  const { estado, entrar } = useSessao();
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<string, string[]>>({});

  const destino = estado.fase === 'dentro' ? paginaDeEntrada(estado.eu) : null;
  useEffect(() => {
    if (destino !== null) router.replace(destino);
  }, [destino, router]);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    setOcupado(true);
    setErro(null);
    setCampos({});
    try {
      await entrar(String(dados.get('identificador')).trim(), String(dados.get('senha')));
    } catch (motivo) {
      setOcupado(false);
      if (!(motivo instanceof ErroDaApi)) return setErro('Algo deu errado. Tente de novo.');
      setCampos(motivo.campos);
      if (motivo.codigo === 'CREDENCIAIS_INVALIDAS') {
        // A mensagem da API só fala em e-mail, e o aluno entra pela matrícula.
        setErro('Matrícula, e-mail ou senha incorretos.');
      } else if (Object.keys(motivo.campos).length === 0) setErro(motivo.message);
    }
  }

  return (
    <PaginaDeAcesso titulo="Entrar">
      <form onSubmit={(evento) => void aoEnviar(evento)}>
        <Campo
          id="identificador"
          rotulo="Matrícula ou e-mail"
          autoComplete="username"
          autoCapitalize="none"
          required
          erros={campos.identificador}
        />
        <Campo
          id="senha"
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          required
          erros={campos.senha}
        />
        <ErroGeral mensagem={erro} />
        <BotaoPrincipal ocupado={ocupado || estado.fase === 'carregando'}>Entrar</BotaoPrincipal>
        <Link href="/esqueci-senha" className={estilos.link}>
          Esqueci a senha
        </Link>
      </form>
    </PaginaDeAcesso>
  );
}
