'use client';
import { HelpCircle } from 'lucide-react';
import { useWalletConnection } from '@/hooks/useWalletConnection';

import { Skeleton } from '@/components/ui/skeleton';
import { CustomTooltip } from '@/components/ui/custom-tooltip';
import { PaymentPlan } from '@/types/payment';
import useGetCurrentPlan from '@/hooks/tanstack/payments/useGetCurrentPlan';
import { formatNumber } from '@/lib/utils';

export const CreditUsage = ({
  credits,
  isCreditLoading,
}: {
  credits: number | null | undefined;
  isCreditLoading: boolean;
}) => {
  const { address } = useWalletConnection();
  const { data: currentPlan } = useGetCurrentPlan(address);

  return isCreditLoading ? (
    <Skeleton className="animate-pulse-light h-8 w-32" />
  ) : (
    <div className="flex items-center gap-x-2">
      <p className="text-3xl font-medium">{credits?.toFixed(2) ?? '0.00'} </p>

      {credits !== null &&
      credits !== undefined &&
      currentPlan === PaymentPlan.FREE ? (
        <CustomTooltip
          text={`You have ${formatNumber(credits) ?? 0} free credits`}
        >
          <HelpCircle className="h-4 w-4" />
        </CustomTooltip>
      ) : null}
    </div>
  );
};
