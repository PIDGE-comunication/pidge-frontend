/**
 * Matrícula (RM) do aluno: exatamente 8 dígitos, como 20240018. A API recusa
 * outro formato; o `pattern` só avisa antes, no próprio campo.
 */
export const PADRAO_DA_MATRICULA = '\d{8}';

export const AJUDA_DA_MATRICULA = '8 dígitos, só números. Ex.: 20240018.';
