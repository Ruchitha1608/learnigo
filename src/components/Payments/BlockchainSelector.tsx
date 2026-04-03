'use client';

import { useState } from 'react';
import { ChevronDown, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {type SupportedBlockchain } from '@/constant/blockchain';
import { useNetworkSwitch } from '@/hooks/useNetworkSwitch';

interface BlockchainSelectorProps {
  selectedBlockchain: SupportedBlockchain | null;
  availableBlockchains: SupportedBlockchain[];
  onBlockchainSelect: (blockchain: SupportedBlockchain) => void;
  needsNetworkSwitch: boolean;
  disabled?: boolean;
}

export function BlockchainSelector({
  selectedBlockchain,
  availableBlockchains,
  onBlockchainSelect,
  needsNetworkSwitch,
  disabled = false,
}: BlockchainSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { handleNetworkSwitch } = useNetworkSwitch();

  const handleBlockchainSelect = (blockchain: SupportedBlockchain) => {
    onBlockchainSelect(blockchain);
    setIsOpen(false);
  };

  const handleSwitchClick = () => {
    if (!selectedBlockchain?.chainId) return;
    handleNetworkSwitch(selectedBlockchain.chainId, selectedBlockchain.name);
  };

  if (availableBlockchains.length === 0) {
    return (
      <div className="bg-primary flex items-center gap-2 rounded-lg border border-yellow-500/20 p-3">
        <AlertTriangle className="text-primary h-4 w-4" />
        <span className="text-primary text-sm">
          No supported blockchains available. Please connect a wallet.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-muted-foreground text-sm font-medium">
          Select Blockchain
        </label>
        {needsNetworkSwitch && (
          <Button
            size="sm"
            variant="default"
            onClick={handleSwitchClick}
            className="text-xs"
          >
            Switch Network
          </Button>
        )}
      </div>

      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="text-foreground bg-card w-full justify-between border-border hover:bg-accent"
            disabled={disabled}
          >
            <div className="flex items-center gap-2">
              {selectedBlockchain ? (
                <>
                  <span>{selectedBlockchain.name}</span>
                  {needsNetworkSwitch && (
                    <Badge variant="destructive" className="text-xs">
                      Switch Required
                    </Badge>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">
                  Select blockchain...
                </span>
              )}
            </div>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-full min-w-[200px]">
          {availableBlockchains.map((blockchain) => (
            <DropdownMenuItem
              key={blockchain.code}
              onClick={() => handleBlockchainSelect(blockchain)}
              className="flex cursor-pointer items-center justify-between"
            >
              <div className="flex flex-col">
                <span className="font-medium">{blockchain.name}</span>
                <span className="text-muted-foreground text-xs">
                  {blockchain.isEvm
                    ? `Chain ID: ${blockchain.chainId}`
                    : 'Solana Network'}
                </span>
              </div>
              {selectedBlockchain?.code === blockchain.code && (
                <Check className="h-4 w-4 text-green-500" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {selectedBlockchain && (
        <div className="text-muted-foreground text-xs">
          <span>Network: {selectedBlockchain.name}</span>
          {selectedBlockchain.isEvm && (
            <span> • Chain ID: {selectedBlockchain.chainId}</span>
          )}
          <span> • Decimals: {selectedBlockchain.decimals}</span>
        </div>
      )}
    </div>
  );
}
