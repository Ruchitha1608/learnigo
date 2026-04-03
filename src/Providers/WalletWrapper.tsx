import { RainbowKitWagmiProvider } from '@/components/providers/WagmiProvider';
import { SolanaWalletProvider } from '@/components/providers/SolanaWalletProvider';

interface WalletProviderWrapperProps {
  children: React.ReactNode;
}

// Combined RainbowKit + Solana wallet providers
export function WalletProviderWrapper({ children }: WalletProviderWrapperProps) {
  return (
    <RainbowKitWagmiProvider>
      <SolanaWalletProvider>
        {children}
      </SolanaWalletProvider>
    </RainbowKitWagmiProvider>
  );
}
