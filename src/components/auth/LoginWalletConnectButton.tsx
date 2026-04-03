'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type WalletType = 'evm' | 'solana';

interface LoginWalletConnectButtonProps {
  isConnecting?: boolean;
}

export const LoginWalletConnectButton: React.FC<LoginWalletConnectButtonProps> = ({
  isConnecting = false,
}) => {
  const [open, setOpen] = useState(false);
  const { openConnectModal } = useConnectModal();
  const { setVisible: setSolanaModalVisible } = useWalletModal();

  const handleWalletClick = (type: WalletType) => {
    setOpen(false);
    
    if (type === 'solana') {
      setSolanaModalVisible(true);
    } else {
      openConnectModal?.();
    }
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        disabled={isConnecting}
        className="text-secondary-foreground "
        size="lg"
      >
        {isConnecting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            Connect Wallet
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card mx-auto max-w-md rounded-2xl border-0 shadow-2xl">
          <DialogHeader className="pb-6">
            <DialogTitle className="text-center text-2xl font-bold text-gray-900">
              Connect Your Wallet
            </DialogTitle>
            <p className="mt-2 text-center text-gray-600">
              Choose your preferred blockchain network
            </p>
          </DialogHeader>

          <div className="flex w-full flex-col gap-y-4 px-2">
            <Button
              className=" h-16 w-full transform rounded-xl border-none text-gray-900 shadow-md transition-all duration-300 hover:scale-[1.02] hover:border-gray-300 hover:from-gray-100 hover:to-gray-200 hover:shadow-lg"
              onClick={() => handleWalletClick('evm')}
              variant="ghost"
            >
              <div className="flex items-center justify-center gap-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg">
                  <Image
                    src="/evm.svg"
                    alt="EVM logo"
                    height={16}
                    width={16}
                    className="rounded-md"
                  />
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold text-secondary">EVM Networks</div>
                  <div className="text-sm text-muted-foreground">
                    Ethereum, Polygon, BSC
                  </div>
                </div>
              </div>
            </Button>

            <Button
              className=" h-16 w-full transform rounded-xl border-none text-gray-900 shadow-md transition-all duration-300 hover:scale-[1.02] hover:border-gray-300 hover:from-gray-100 hover:to-gray-200 hover:shadow-lg"
              onClick={() => handleWalletClick('solana')}
              variant="ghost"
            >
              <div className="flex items-center justify-center gap-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg">
                  <Image
                    src="/Solana Logo.svg"
                    alt="Solana logo"
                    height={20}
                    width={20}
                    className="rounded-md"
                  />
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold  text-secondary">Solana</div>
                  <div className="text-sm text-muted-foreground">Fast & Low Cost</div>
                </div>
              </div>
            </Button>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-4">
            <p className="text-center text-xs text-gray-500">
              By connecting, you agree to our Terms of Service
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
