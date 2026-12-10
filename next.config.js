/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // O lint roda como passo próprio no CI (script `lint`), por isso não
    // bloqueia o `next build`. Mantém o build rápido e o lint explícito.
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
