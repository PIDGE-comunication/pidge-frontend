'use client';

import { useState } from 'react';

import { ANOS, CURSOS, TOTAL_TURMAS, TURNOS } from './conteudo';
import estilos from './landing.module.css';

/**
 * Matriz de turmas: ao escolher um curso, monta os 9 códigos (3 anos × 3
 * turnos) como o sistema faz no cadastro do aluno.
 */
export function Turmas() {
  const [sigla, setSigla] = useState<string>(CURSOS[0].sigla);
  const curso = CURSOS.find((item) => item.sigla === sigla) ?? CURSOS[0];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {CURSOS.map((item) => (
          <button
            key={item.sigla}
            type="button"
            onClick={() => setSigla(item.sigla)}
            aria-pressed={item.sigla === sigla}
            className={estilos.curso}
          >
            {item.sigla}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="headline text-2xl sm:text-3xl">{curso.nome}</h3>
        <span className="kicker">{curso.area}</span>
      </div>

      <hr className="rule mt-3" />

      <div className="mt-5 overflow-x-auto">
        <table className="news-table">
          <thead>
            <tr>
              <th>Turno</th>
              {ANOS.map((ano) => (
                <th key={ano}>{ano}º Ano</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TURNOS.map((turno) => (
              <tr key={turno.letra}>
                <td>
                  <span className="smallcaps font-bold">{turno.nome}</span>
                </td>
                {ANOS.map((ano) => (
                  <td key={ano}>
                    <span className="codigo-turma">{`${curso.sigla}${ano}${turno.letra}`}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="byline mt-4 text-sm">
        O publicador escolhe obrigatoriamente curso, turno e turma ao criar um comunicado. O
        sistema gera todas as combinações possíveis — {CURSOS.length} cursos × {TURNOS.length}{' '}
        turnos × {ANOS.length} anos ={' '}
        <strong className="text-ink not-italic">{TOTAL_TURMAS} turmas</strong>.
      </p>
    </div>
  );
}
