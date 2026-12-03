import { lista } from '@/componentes/lista/lista';

/**
 * A senha provisória aparece uma vez: a API não a guarda (§10, item 3). Quem
 * a recebe troca no primeiro acesso.
 */
export function SenhaParaEntregar({
  nome,
  login,
  senha,
}: {
  nome: string;
  login: string | null;
  senha: string;
}) {
  return (
    <section className={lista.quadro} aria-labelledby="senha-para-entregar" role="status">
      <h2 id="senha-para-entregar">Senha provisória de {nome}</h2>
      {login !== null && (
        <p>
          Entra com <strong>{login}</strong> e a senha:
        </p>
      )}
      <p className={lista.senha}>{senha}</p>
      <p className={lista.detalhe}>
        Anote ou entregue agora: ela não aparece de novo. No primeiro acesso a pessoa cria a senha
        dela.
      </p>
    </section>
  );
}
