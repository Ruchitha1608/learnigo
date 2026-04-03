"use client";

import { type FC, type ReactNode, useMemo } from "react";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  MathWalletAdapter,
  TrustWalletAdapter,
  CoinbaseWalletAdapter,
} from "@solana/wallet-adapter-wallets";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";

const SolanaWalletProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const network = WalletAdapterNetwork.Mainnet;

  // Use browser-friendly RPC endpoint for mainnet
  const endpoint = useMemo(() => {
    // Try to use custom RPC endpoint from environment first
    const customEndpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_ENDPOINT;
    if (customEndpoint) {
      return customEndpoint;
    }
    
    // Use PublicNode as default - it's free and browser-compatible
    return "https://solana.publicnode.com";
  }, []);

  // wallets
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
      new MathWalletAdapter(),
      new TrustWalletAdapter(),
      new CoinbaseWalletAdapter(),
    ],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider 
        wallets={wallets} 
        autoConnect
        onError={(error) => {
          // Suppress common RPC errors from wallet adapter
          if (error.message?.includes('403') || 
              error.message?.includes('Failed to fetch') ||
              error.message?.includes('Token mint could not be unpacked')) {
            console.debug('Wallet adapter RPC error (suppressed):', error.message);
            return;
          }
          console.error('Wallet error:', error);
        }}
      >
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};

export { SolanaWalletProvider };
