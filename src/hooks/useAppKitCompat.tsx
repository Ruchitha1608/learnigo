// Compatibility layer for migrating from Reown AppKit to RainbowKit + Solana
import { useAccount, useDisconnect as useWagmiDisconnect, useChainId } from 'wagmi';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useConnectModal, useAccountModal } from '@rainbow-me/rainbowkit';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useMemo } from 'react';

// Compatibility hook for useAppKitAccount
// NOTE: This returns EVM wallet state only. For Solana, use useWallet() directly.
// This prevents Solana addresses from being incorrectly treated as EVM addresses.
export function useAppKitAccount() {
  const { address, isConnected } = useAccount();

  return useMemo(() => ({
    address: address,
    isConnected: isConnected,
    status: isConnected ? 'connected' : 'disconnected',
  }), [address, isConnected]);
}

// Compatibility hook for useAppKit (modal controls)
export function useAppKit() {
  const { openConnectModal } = useConnectModal();
  const { openAccountModal } = useAccountModal();
  const { setVisible } = useWalletModal();
  const { isConnected: evmConnected } = useAccount();
  const { connected: solanaConnected } = useWallet();

  return useMemo(() => ({
    open: () => {
      // If EVM wallet is connected, open account modal
      if (evmConnected && openAccountModal) {
        openAccountModal();
      }
      // If Solana wallet is connected, do nothing
      // (Solana wallet adapter doesn't have an account modal like RainbowKit)
      else if (solanaConnected) {
        // Solana wallet details are already shown in ProfilePopover
       // console.log('Solana wallet is already connected. Wallet details are shown in the profile popover.');
        return;
      }
      // Otherwise open connect modal
      else if (openConnectModal) {
        openConnectModal();
      } else {
        setVisible(true);
      }
    },
    isConnected: evmConnected || solanaConnected,
  }), [openConnectModal, openAccountModal, setVisible, evmConnected, solanaConnected]);
}

// Compatibility hook for useAppKitProvider
export function useAppKitProvider() {
  const { connection } = useConnection();
  
  return useMemo(() => ({
    connection,
  }), [connection]);
}

import { CHAIN_NAMES } from '@/constant/blockchain';

// Compatibility hook for useAppKitNetwork
export function useAppKitNetwork() {
  const chainId = useChainId();
  const { connected: solanaConnected } = useWallet();
  
  return useMemo(() => {
    // If Solana wallet is connected, return Solana network info
    if (solanaConnected) {
      return {
        chainId: 'solana' as const,
        caipNetwork: {
          id: 'solana',
          name: 'Solana',
        },
      };
    }
    
    // Return EVM network info
    return {
      chainId,
      caipNetwork: chainId ? {
        id: chainId,
        name: CHAIN_NAMES[chainId] || 'Unknown Network',
      } : undefined,
    };
  }, [chainId, solanaConnected]);
}

// Compatibility hook for useDisconnect
export function useDisconnect() {
  const { disconnect: wagmiDisconnect } = useWagmiDisconnect();
  const wallet = useWallet();

  return useMemo(() => ({
    disconnect: () => {
      wagmiDisconnect();
      if (wallet.disconnect) {
        void wallet.disconnect();
      }
    },
  }), [wagmiDisconnect, wallet]);
}
// Additional compatibility for Solana-specific hooks
export function useAppKitConnection() {
  const { connection } = useConnection();
  return { connection };
}