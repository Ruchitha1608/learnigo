'use client';
import { useWalletConnection } from '@/hooks/useWalletConnection';

import { Skeleton } from '@/components/ui/skeleton';
import useGetLifeTimeCredits from '@/hooks/tanstack/payments/useGetLifeTimeCredits';

export const LifeTimeCredits = () => {
  const { isConnected, address } = useWalletConnection();

  const { data: credits, isLoading } = useGetLifeTimeCredits(
    isConnected ? address : undefined
  );

  return isLoading ? (
    <Skeleton className="animate-pulse-light bg-card h-8 w-12" />
  ) : (
    <span className="text-primary text-sm font-medium sm:text-base md:text-lg">
      {credits?.toFixed(2) ?? '0.00'}
    </span>
  );
};
