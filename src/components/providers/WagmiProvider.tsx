'use client';

import type React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { config } from '@/lib/wagmi';
import { ClientOnlyWagmi } from './ClientOnlyWagmi';

const queryClient = new QueryClient();

export function RainbowKitWagmiProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClientOnlyWagmi>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider>
            {children}
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </ClientOnlyWagmi>
  );
}
