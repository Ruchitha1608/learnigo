import { useState, useEffect, useMemo } from 'react';
import { useAccount } from 'wagmi';

import { useWalletConnection } from './useWalletConnection';
import { SupportedBlockchain, getSolanaBlockchain, getEvmBlockchains, getBlockchainByChainId, SUPPORTED_BLOCKCHAINS } from '@/constant/blockchain';

export function useBlockchainSelection() {
  const { chainId } = useAccount();
  const { isEVMConnected, isSolanaConnected } = useWalletConnection();
  
  const [selectedBlockchain, setSelectedBlockchain] = useState<SupportedBlockchain | null>(null);

  // Get available blockchains based on wallet connection
  const availableBlockchains = useMemo(() => {
    if (isSolanaConnected) {
      const solanaBlockchain = getSolanaBlockchain();
      return solanaBlockchain ? [solanaBlockchain] : [];
    }
    
    if (isEVMConnected) {
      return getEvmBlockchains();
    }
    
    return [];
  }, [isEVMConnected, isSolanaConnected]);

  // Auto-select blockchain based on current wallet connection
  useEffect(() => {
    if (isSolanaConnected) {
      const solanaBlockchain = getSolanaBlockchain();
      if (solanaBlockchain) {
        setSelectedBlockchain(solanaBlockchain);
      }
    } else if (isEVMConnected && chainId) {
      const currentChainBlockchain = getBlockchainByChainId(chainId);
      if (currentChainBlockchain) {
        setSelectedBlockchain(currentChainBlockchain);
      } else {
        // If current chain is not supported, default to first available EVM blockchain
        const evmBlockchains = getEvmBlockchains();
        if (evmBlockchains.length > 0) {
          setSelectedBlockchain(evmBlockchains[0]!);
        }
      }
    } else {
      setSelectedBlockchain(null);
    }
  }, [chainId, isEVMConnected, isSolanaConnected]);

  // Check if selected blockchain is compatible with current wallet
  const isBlockchainCompatible = useMemo(() => {
    if (!selectedBlockchain) return false;
    
    if (selectedBlockchain.isEvm && isEVMConnected) {
      return true;
    }
    
    if (!selectedBlockchain.isEvm && isSolanaConnected) {
      return true;
    }
    
    return false;
  }, [selectedBlockchain, isEVMConnected, isSolanaConnected]);

  // Check if user needs to switch network for EVM
  const needsNetworkSwitch = useMemo(() => {
    if (!selectedBlockchain || !isEVMConnected || !selectedBlockchain.isEvm) {
      return false;
    }
    
    return chainId !== selectedBlockchain.chainId;
  }, [selectedBlockchain, chainId, isEVMConnected]);

  return {
    selectedBlockchain,
    setSelectedBlockchain,
    availableBlockchains,
    isBlockchainCompatible,
    needsNetworkSwitch,
    supportedBlockchains: SUPPORTED_BLOCKCHAINS,
  };
}