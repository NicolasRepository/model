import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

// PLACEHOLDER: ajuste title/description (e demais campos de metadata) por projeto.
export const metadata: Metadata = {
  title: {
    default: 'Web Template',
    template: '%s — Web Template',
  },
  description: 'Template base para projetos web em Next.js. Ajuste por projeto.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
