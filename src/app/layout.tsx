import type { Metadata } from 'next';
import { AuthBar } from '@/components/AuthBar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Книга рецептов — Лабораторная работа 3',
  description: 'Zod, Auth.js, RBAC и компонентные тесты Vitest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        <AuthBar />
        {children}
      </body>
    </html>
  );
}

