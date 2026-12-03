'use client';

import Link from 'next/link';

import estilos from '@/componentes/painel/painel.module.css';
import { Espera, LinhaDeComunicado, Numeros, Secao } from '@/componentes/painel/painel';
import { useDashboard } from '@/lib/use-dashboard';

export default function InicioDoAluno() {
  const { dados, erro, recarregar } = useDashboard();
  if (dados?.papel !== 'ALUNO') return <Espera erro={erro} recarregar={recarregar} />;

  return (
    <>
      <h1 className="text-4xl">Início</h1>
      <Numeros
        itens={[
          ['Comunicados não lidos', dados.comunicadosNaoLidos],
          ['Notificações não lidas', dados.notificacoesNaoLidas],
        ]}
      />
      <Secao titulo="Próximos na agenda" vazio="Nada marcado por enquanto.">
        {dados.proximos.map((item) => (
          <LinhaDeComunicado key={item.id} comunicado={item.comunicado} />
        ))}
      </Secao>
      <Link href="/agenda" className={estilos.mais}>
        Ver a agenda completa
      </Link>
      <Secao titulo="Ainda não lidos" vazio="Você leu todos os comunicados.">
        {dados.naoLidos.map((comunicado) => (
          <LinhaDeComunicado key={comunicado.id} comunicado={comunicado} />
        ))}
      </Secao>
    </>
  );
}
