import { useAccount } from "wagmi";
import { useWallet } from '@solana/wallet-adapter-react';
import { useMemo } from 'react';

export function useWalletConnection() {
  const { address, isConnected } = useAccount();
  const { publicKey: solanaPublicKey, connected: solanaConnected } = useWallet();

  const walletInfo = useMemo(() => {
    const hasWalletConnected = isConnected || solanaConnected;
    const isWalletConnected = hasWalletConnected;
    const walletAddress = address || solanaPublicKey?.toBase58();
    const walletType = isConnected ? 'evm' : solanaConnected ? 'solana' : null;

    return {
      isWalletConnected,
      walletAddress,
      walletType,
      isEVMConnected: isConnected,
      isSolanaConnected: solanaConnected,
      evmAddress: address,
      solanaAddress: solanaPublicKey?.toBase58(),
      // Compatibility with existing code
      address: walletAddress,
      isConnected: isWalletConnected,
    };
  }, [address, isConnected, solanaPublicKey, solanaConnected]);

  return walletInfo;
}
