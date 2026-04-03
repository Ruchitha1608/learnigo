'use client';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { Package } from 'lucide-react';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import Image from 'next/image';

const UsageTabs = dynamic(
  () =>
    import('@/components/usage-analytics/usage-tabs').then((mod) => ({
      default: mod.UsageTabs,
    })),
  {
    loading: () => <Skeleton className="h-[400px] w-full rounded-xl" />,
    ssr: false,
  }
);

const LifeTimeCredits = dynamic(
  () =>
    import('@/components/Payments/LifeTimeCredits').then((mod) => ({
      default: mod.LifeTimeCredits,
    })),
  { loading: () => <Skeleton className="h-6 w-20" />, ssr: false }
);

const DashboardCards = dynamic(
  () =>
    import('@/components/Payments/DashboardCards').then((mod) => ({
      default: mod.DashboardCards,
    })),
  {
    loading: () => <Skeleton className="h-[150px] w-full rounded-xl" />,
    ssr: false,
  }
);

function UsageContent() {
  return (
    <div className="flex h-full flex-col gap-y-4 p-3 sm:p-6 md:px-6 md:py-8">
      <div className="bg-sidebar flex h-full flex-col gap-y-4 rounded-lg p-4 md:px-6 md:py-8">
        <div className="flex flex-col gap-y-2 sm:flex-row sm:items-center sm:justify-between sm:gap-y-0">
          <div className="flex flex-col gap-y-1">
            <h3 className="text-foreground text-lg font-light sm:text-xl">
              Usage Analytics
            </h3>
            <p className="text-muted-foreground max-w-xl text-xs sm:text-sm">
              Monitor your credit usage, billing cycles, and transaction
              history. Track your spending patterns and optimize your plan
              usage.
            </p>
          </div>

          <div className="flex items-center gap-x-2">
            <p className="text-foreground text-sm sm:text-lg">
              Lifetime Credits Usage:
            </p>
            <LifeTimeCredits />
          </div>
        </div>

        <DashboardCards />

        <UsageTabs />
      </div>
    </div>
  );
}

export default function Usage() {
  // This automatically clears loading state when page mounts


  const { isWalletConnected } = useWalletConnection();

  if (!isWalletConnected) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-5">
        {/* Icon Container */}
        <div className="relative">
          <div className="bg-transparent mb-4 flex h-24 w-24 items-center justify-center rounded-full">
           <Image
                         src="/generalized-logo.svg"
                         alt="Generalized Logo"
                         height={100}
                         width={100}
                         className="relative z-10"
                       />
          </div>
          {/* Pulse animation */}
          <div className="bg-primary/10 absolute inset-0 h-24 w-24 animate-pulse rounded-full" />
        </div>

        {/* Content */}
        <div className="max-w-md space-y-4 text-center">
          <h2 className="text-foreground text-2xl font-bold">
            Connect Your Wallet
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Connect your EVM or Solana wallet to access your usage analytics and
            plan details.
          </p>
        </div>

        {/* Features Preview */}
      </div>
    );
  }
  return <UsageContent />;
}
