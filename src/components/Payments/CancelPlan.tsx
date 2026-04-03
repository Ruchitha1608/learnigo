'use client';
import { toast } from 'sonner';
import { Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useWalletConnection } from '@/hooks/useWalletConnection';

import { useInvalidateAllQueries } from '@/lib/revalidation';
import { useState } from 'react';
import useCancelAtlosSubscription from '@/hooks/tanstack/payments/useCancelAtlosSubscription';

export const CancelPlan = () => {
  const router = useRouter();

  const { address } = useWalletConnection();
  const cancelSub = useCancelAtlosSubscription();
  const [open, setOpen] = useState(false);
  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();

  const handleCancelSubscription = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }
    try {
      await cancelSub.mutateAsync(undefined, {
        onError: (error) => {
          console.error('Error canceling subscription:', error);
          toast.error('Failed to cancel subscription. Please try again.');
          setOpen(false);
        },
        onSuccess: (data) => {
          invalidateAllPaymentQueries({ walletAddress: address });
          toast.success("Subscription canceled successfully.");
          setOpen(false);
          router.push('/');
        },
      });
    } catch (error) {
      toast.error('Failed to cancel subscription. Please try again.');
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="secondary" className="w-full">
          <X className="mr-1 h-4 w-4" />
          Cancel Plan
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            If you proceed, all outstanding dues will be cleared, and your
            authorization balance will be reset to zero. <br />
            <br />
            To continue using our features, you&#39;ll need to switch to a new
            payment plan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-end gap-x-2">
          <AlertDialogCancel>Keep My Plan</AlertDialogCancel>
          <Button
            disabled={cancelSub.isPending}
            onClick={() => handleCancelSubscription()}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {cancelSub.isPending && (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            )}
            Confirm
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
