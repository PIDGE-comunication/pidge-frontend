'use client';

import Link from 'next/link';

import estilos from '@/componentes/painel/painel.module.css';
import { Espera, LinhaDeComunicado, Numeros, Secao } from '@/componentes/painel/painel';
import { useDashboard } from '@/lib/use-dashboard';

export default function Painel() {
  const { dados, erro, recarregar } = useDashboard();
  if (dados === null || dados.papel === 'ALUNO') {
    return <Espera erro={erro} recarregar={recarregar} />;
  }

  return (
    <>
      <h1 className="text-4xl">Painel</h1>
      <Numeros
        itens={[
          ['Conflitos pendentes', dados.conflitosPendentes],
          ['Notificações não lidas', dados.notificacoesNaoLidas],
          ['Meus publicados', dados.meusComunicados.PUBLICADO ?? 0],
          ['Meus rascunhos', dados.meusComunicados.RASCUNHO ?? 0],
          ...(dados.papel === 'SUPER_ADMIN'
            ? ([
                ['Autorizações na fila', dados.autorizacoesPendentes],
                ['Credenciais a entregar', dados.entregasPendentes],
                ['Alunos ativos', dados.usuarios.ALUNO ?? 0],
              ] as Array<[string, number]>)
            : []),
        ]}
      />
      {dados.papel === 'SUPER_ADMIN' && dados.entregasPendentes > 0 && (
        <Link href="/usuarios/entregas" className={estilos.mais}>
          Entregar as senhas pendentes
        </Link>
      )}
      {dados.papel === 'SUPER_ADMIN' && (
        <Secao titulo="Aguardando autorização" vazio="Nenhum pedido na fila.">
          {dados.filaDeAutorizacoes.map((pedido) => (
            <LinhaDeComunicado
              key={pedido.id}
              comunicado={{ ...pedido.comunicado, local: null }}
              detalhe={`pedido por ${pedido.solicitante.nome}`}
              href={`/autorizacoes/${pedido.id}`}
            />
          ))}
        </Secao>
      )}
      {dados.papel === 'SUPER_ADMIN' && (
        <Secao titulo="Conflitos pendentes" vazio="Nenhum conflito de agenda pendente.">
          {dados.conflitosRecentes.map((conflito) => (
            <LinhaDeComunicado
              key={conflito.id}
              comunicado={{
                ...conflito.comunicadoA,
                titulo: `${conflito.comunicadoA.titulo} × ${conflito.comunicadoB.titulo}`,
              }}
              detalhe={`${conflito.alunosAfetados} ${conflito.alunosAfetados === 1 ? 'aluno afetado' : 'alunos afetados'}`}
              href={`/conflitos?conflito=${conflito.id}`}
            />
          ))}
        </Secao>
      )}
      <Secao titulo="Meus próximos eventos" vazio="Nenhum evento publicado por vir.">
        {dados.proximosEventos.map((comunicado) => (
          <LinhaDeComunicado key={comunicado.id} comunicado={comunicado} />
        ))}
      </Secao>
      <Secao titulo="Meus últimos comunicados" vazio="Você ainda não criou comunicados.">
        {dados.ultimosComunicados.map((comunicado) => (
          <LinhaDeComunicado key={comunicado.id} comunicado={comunicado} />
        ))}
      </Secao>
    </>
  );
}
