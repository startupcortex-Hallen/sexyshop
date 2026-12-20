'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div key={isAdmin ? 'admin' : pathname} className={isAdmin ? undefined : 'animate-page-in'}>
      {children}
    </div>
  );
}
