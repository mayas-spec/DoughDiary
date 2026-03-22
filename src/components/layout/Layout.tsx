import type { ReactNode } from 'react';
import { Header } from './Header';
import { Nav } from './Nav';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen min-h-dvh bg-bg">
      <Header />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6 pb-4">
          {children}
        </div>
      </main>

      <Nav />
    </div>
  );
}
