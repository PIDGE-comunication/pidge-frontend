import type { NextConfig } from 'next';

/**
 * O navegador só fala com a própria origem. Em produção quem separa /api é o
 * Caddy; em desenvolvimento, este rewrite. Assim o cookie de refresh
 * (SameSite=Lax) e os caminhos são os mesmos nos dois ambientes.
 */
const config: NextConfig = {
  poweredByHeader: false,
  // Só o necessário para rodar, sem node_modules inteiro: é o que vai na imagem.
  output: 'standalone',
  async rewrites() {
    if (process.env.NODE_ENV === 'production') return [];
    const api = process.env.API_URL ?? 'http://localhost:3333';
    return [{ source: '/api/:caminho*', destination: `${api}/api/:caminho*` }];
  },
};

export default config;
