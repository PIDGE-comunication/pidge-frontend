import { formatarPeriodo } from '@/lib/formato';
import type { ConflitoPotencial } from '@/lib/tipos';

/** Os choques de agenda do 409 e do dry-run, no mesmo formato (§6.2). */
export function ListaDeConflitos({ conflitos }: { conflitos: ConflitoPotencial[] }) {
  return (
    <ul>
      {conflitos.map((conflito) => (
        <li key={conflito.comunicadoId}>
          <strong>{conflito.titulo}</strong>, de {conflito.autor.nome}
          <br />
          {formatarPeriodo(conflito.inicioEvento, conflito.fimEvento)} ·{' '}
          {conflito.minutosSobrepostos} min em comum · {conflito.alunosAfetados}{' '}
          {conflito.alunosAfetados === 1 ? 'aluno afetado' : 'alunos afetados'}
        </li>
      ))}
    </ul>
  );
}
