import type { NextConfig } from 'next';

/**
 * O navegador só fala com a própria origem: o cookie de refresh (SameSite=Lax)
 * e os caminhos são os mesmos em todo ambiente. Quem separa `/api` muda:
 *
 * - em desenvolvimento, este rewrite, para a API local;
 * - na VPS, o Caddy, na frente dos dois (sem `API_URL`, aqui não há rewrite);
 * - na Vercel, este rewrite, para a API no Render (`API_URL` definida no
 *   projeto; é lida no build).
 */
const config: NextConfig = {
  poweredByHeader: false,
  // Só o necessário para rodar, sem node_modules inteiro: é o que vai na imagem.
  output: 'standalone',
  async rewrites() {
    const desenvolvimento = process.env.NODE_ENV !== 'production';
    const api = process.env.API_URL ?? (desenvolvimento ? 'http://localhost:3333' : undefined);
    if (api === undefined) return [];
    return [{ source: '/api/:caminho*', destination: `${api.replace(/\/+$/, '')}/api/:caminho*` }];
  },
};

export default config;
