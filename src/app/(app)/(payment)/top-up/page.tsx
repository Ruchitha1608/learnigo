'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import Image from 'next/image';

const TopUpForm = dynamic(
  () =>
    import('@/components/Payments/TopupForm').then((mod) => ({
      default: mod.TopUpForm,
    })),
  {
    loading: () => <Skeleton className="h-[400px] w-full rounded-xl" />,
    ssr: false,
  }
);

export default function TopupPage() {
  const { isWalletConnected } = useWalletConnection();
  const showDebug = process.env.NODE_ENV === 'development';

   // Show connect wallet message if no wallet connected
    if (!isWalletConnected) {
      return (
        <div className="bg-card mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
          <div className="flex flex-col gap-y-1">
            <h1 className="text-foreground text-xl">Complete Your Purchase</h1>
            <p className="text-muted-foreground max-w-lg text-sm">
              Upgrade, downgrade, or cancel your plan at any time. Changes will take
              effect at the start of your next billing cycle.
            </p>
          </div>
  
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-transparent mb-4 rounded-full p-4">
            <Image
                          src="/generalized-logo.svg"
                          alt="Generalized Logo"
                          height={100}
                          width={100}
                          className="relative z-10"
                        />
            </div>
            <h2 className="text-foreground mb-2 text-xl font-semibold">
              Connect Your Wallet
            </h2>
            <p className="text-muted-foreground max-w-md">
             Please connect your EVM or Solana wallet to view and manage top-up credits.
            </p>
          </div>
        </div>
      );
    }

  return (
    <div className="flex flex-col gap-y-4 p-5 px-6">
      <div className="flex flex-col gap-y-1">
        <h3 className="text-foreground text-2xl font-light">
          Complete Your Purchase
        </h3>
        <p className="text-muted-foreground max-w-xl">
          Upgrade, downgrade, or cancel your plan at any time. Changes will take
          effect at the start of your next billing cycle.
        </p>
      </div>

      <TopUpForm />
    </div>
  );
}
