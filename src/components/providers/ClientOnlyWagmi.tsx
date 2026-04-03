'use client';

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface ClientOnlyWagmiProps {
  children: ReactNode;
}

export function ClientOnlyWagmi({ children }: ClientOnlyWagmiProps) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  return <>{children}</>;
}
