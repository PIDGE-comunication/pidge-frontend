import type { NextConfig } from 'next';

/**
 * O navegador só fala com a própria origem. Em produção quem separa /api é o
 * Caddy; em desenvolvimento, este rewrite. Assim o cookie de refresh
 * (SameSite=Lax) e os caminhos são os mesmos nos dois ambientes.
 */
const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    if (process.env.NODE_ENV === 'production') return [];
    const api = process.env.API_URL ?? 'http://localhost:3333';
    return [{ source: '/api/:caminho*', destination: `${api}/api/:caminho*` }];
  },
};

export default config;
