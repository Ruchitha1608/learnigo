/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { getBalance } from '@wagmi/core';
import { Loader2, MoveRight, Wallet, Coins } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { useAccount, useConfig } from 'wagmi';
import { type Address, formatUnits } from 'viem';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import useGetPendingPayment from '@/hooks/tanstack/payments/useGetPendingPayment';

import { useInvalidateAllQueries } from '@/lib/revalidation';
import { formatNumber } from '@/lib/utils';

import useCreateSubscription from '@/hooks/tanstack/payments/useCreateSubscription';
import useGetSubscriptionPlanDetails from '@/hooks/tanstack/payments/useGetSubscriptionPlanDetails';


import useGetUser from '@/hooks/tanstack/user/useGetuser';
import { env } from '@/env';
import { USDC_ADDRESSES, USDC_E_ADDRESSES, CHAIN_NAMES } from '@/constant/blockchain';
import { subscriptionPlans, isUpgradeFromCurrent } from '@/constant/plan';
import { SubscriptionTier, BillingPeriod } from '@/types/payment';

// Helper function to get USDC address by chain ID
const getUsdcAddressByChainId = (
  chainId: number | undefined
): string | null => {
  if (!chainId) return null;
  return USDC_ADDRESSES[chainId] || null;
};

// Helper function to get subscription amount based on plan and period
const getSubscriptionAmount = (
  plan: SubscriptionTier,
  period: BillingPeriod
): number => {
  if (plan === 'FREE') return 0;

  const planData = subscriptionPlans.find((p) => p.value === plan);
  if (!planData) return 0;

  return period === 'MONTHLY' ? planData.monthlyPrice : planData.yearlyPrice;
};

// Declare Atlos global type
declare global {
  interface Window {
    atlos: {
      Pay: (config: {
        merchantId: string;
        orderId: string;
        orderCurrency: string;
        userName?: string;
        userEmail?: string;
        captureEmail?: boolean;
        subscription?: {
          amount: number;
          unit: number;
          interval: number;
          paymentCount?: number;
        }[];
        theme?: string;
        noBuyCrypto?: boolean;
        postbackUrl?: string | null;
        onSuccess?: (data: any) => void;
        onCanceled?: (data: any) => void;
        onCompleted?: (data: any) => void;
      }) => void;
      RECURRENCE_MONTH: number;
      RECURRENCE_YEAR: number;
    };
  }
}

export const PlanSelection = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { chainId } = useAccount();
  const { address, isSolanaConnected } = useWalletConnection();
  const wagmiConfig = useConfig();
  const selectedTier = searchParams.get('plan') as SubscriptionTier | null;
  const selectionPeriod = searchParams.get('period') as BillingPeriod;

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionTier>(
    (selectedTier ?? 'STARTER') as SubscriptionTier
  );
  const [selectedBillingPeriod, setSelectedBillingPeriod] =
    useState<BillingPeriod>(selectionPeriod ?? 'MONTHLY');
  // const [authorizedAutomaticPayments, setAuthorizedAutomaticPayments] =
  //   useState(false);
  // const [isAuthorizing, setIsAuthorizing] = useState(false);
  // const [customerId, setCustomerId] = useState<string | null>(null);

  // Get USDC address dynamically based on chain
  const usdcAddress = getUsdcAddressByChainId(chainId);
  const [selectedToken, setSelectedToken] = useState<string | null>(
    usdcAddress
  );
  const [refetchToggle, setRefetchToggle] = useState(false);
  const [usdcBalance, setUsdcBalance] = useState('0.00');
  const [usdcError, setUsdcError] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isFetchingBalance, setIsFetchingBalance] = useState(false);

  // Get the subscription amount based on plan and period
  const subscriptionAmount = getSubscriptionAmount(
    selectedPlan,
    selectedBillingPeriod
  );

  // console.log("Selected Plan:", selectedPlan);
  // console.log("Selected Billing Period:", selectedBillingPeriod);
  // console.log("Subscription Amount:", subscriptionAmount);

  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();

  const createSubscription = useCreateSubscription();

  // Fetch subscription plan details to check if user has an active subscription
  const { data: subscriptionData } = useGetSubscriptionPlanDetails(address);
  const { data: user } = useGetUser(address);
  // Update selected token when chain changes
  useEffect(() => {
    const newUsdcAddress = getUsdcAddressByChainId(chainId);
    setSelectedToken(newUsdcAddress);
  }, [chainId]);

  // const { data: walletClient } = useWalletClient();
  const getPlanAmount = (
    plan: SubscriptionTier,
    period: BillingPeriod
  ): number => {
    if (plan === 'FREE') return 0;

    const planData = subscriptionPlans.find((p) => p.value === plan);
    if (!planData) return 0;

    return period === 'MONTHLY' ? planData.monthlyPrice : planData.yearlyPrice;
  };

  const [planAmount, setPlanAmount] = useState(
    getPlanAmount(selectedPlan, selectedBillingPeriod)
  );

  const { data: pendingAmount, isLoading: fetchingPendingPayment } =
    useGetPendingPayment(address);

  const handleError = (error: unknown, message: string) => {
    console.error(message, error);
    toast.error(message);
  };

  // Fetch USDC balance for current chain
  useEffect(() => {
    const fetchBalance = async (): Promise<void> => {
      if (!address || !usdcAddress) {
        setUsdcBalance('0.00');
        setUsdcError(usdcAddress ? null : 'USDC not supported on this chain');
        return;
      }

      try {
        setIsFetchingBalance(true);
        setUsdcError(null);

        // Fetch native USDC balance
        const { value, decimals } = await getBalance(wagmiConfig, {
          address: address as Address,
          token: usdcAddress as Address,
        });

        let totalBalance = value;

        // If chain has bridged USDC.e, fetch that balance too
        const usdcEAddress = chainId ? USDC_E_ADDRESSES[chainId] : null;
        if (usdcEAddress) {
          // console.log('Fetching bridged USDC.e balance...');
          // console.log('USDC.e Address:', usdcEAddress);

          const bridgedBalance = await getBalance(wagmiConfig, {
            address: address as Address,
            token: usdcEAddress as Address,
          });

          totalBalance = value + bridgedBalance.value;
          // console.log(
          //   'Total Balance (native + bridged):',
          //   totalBalance.toString()
          // );
        }

        const balance = formatUnits(totalBalance, decimals);
        setUsdcBalance(balance);
      } catch (error) {
        console.error('Error fetching USDC balance:', error);
        setUsdcError('Failed to fetch balance');
        setUsdcBalance('0.00');
      } finally {
        setIsFetchingBalance(false);
      }
    };

    void fetchBalance();
  }, [address, chainId, usdcAddress, refetchToggle, wagmiConfig]);

  const truncateAddress = (address: string | undefined): string => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Update planAmount whenever selectedPlan or selectedBillingPeriod changes
  useEffect(() => {
    setPlanAmount(getPlanAmount(selectedPlan, selectedBillingPeriod));
  }, [selectedPlan, selectedBillingPeriod]);

  // Function to determine if this is an upgrade
  const isUpgrade = (): boolean => {
    if (!subscriptionData?.subscription) return false;

    const currentTier = subscriptionData.subscription.subscriptionPlan;

    if (!currentTier) return false;

    return isUpgradeFromCurrent(
      currentTier,
      selectedPlan.toUpperCase() as SubscriptionTier
    );
  };

  // Atlos callback handlers
  const handleSuccess = async (data: any) => {
    try {
      await createSubscription.mutateAsync({
        subscriptionTier: selectedPlan.toUpperCase() as SubscriptionTier,
        billingPeriod: selectedBillingPeriod,
        isUpgrade: isUpgrade(),
      });

      await invalidateAllPaymentQueries({ walletAddress: address! });
      toast.success(
        'Payment successful! Please wait while we set up your subscription...'
      );
      setIsProcessingPayment(false);
      router.push('/usage');
    } catch (error) {
      console.error('Error creating subscription:', error);
      toast.error(
        'Payment succeeded but subscription creation failed. Please contact support.'
      );
      setIsProcessingPayment(false);
    }
  };

  const handleCanceled = (data: any) => {
    // console.log("Atlos payment canceled:", data);
    toast.info('Payment was canceled');
    setIsProcessingPayment(false);
  };

  const handleCompleted = (data: any) => {
    // console.log("Atlos payment completed:", data);
    setIsProcessingPayment(false);
  };

  // New Atlos payment handler
  const handlePay = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!usdcAddress) {
      toast.error(
        'USDC is not supported on this chain. Please switch to a supported network.'
      );
      return;
    }

    // Check USDC balance
    const currentBalance = parseFloat(usdcBalance);
    if (currentBalance < subscriptionAmount) {
      toast.error(
        `Insufficient USDC balance. You have ${formatNumber(currentBalance)} USDC but need ${subscriptionAmount} USDC.`,
        { duration: 5000 }
      );
      return;
    }

    try {
      setIsProcessingPayment(true);

      const orderId = `order_${Date.now()}_${address.slice(2, 10)}`;

      const recurrenceUnit =
        selectedBillingPeriod === 'MONTHLY'
          ? window.atlos.RECURRENCE_MONTH
          : window.atlos.RECURRENCE_YEAR;

       // Use existing user data if available, otherwise Atlos will prompt
      const hasEmail = user?.email && user.email.trim() !== '';
      const hasUsername = user?.username && user.username.trim() !== '';

      window.atlos.Pay({
        merchantId: env.NEXT_PUBLIC_MERCHANT_ID,
        orderId: orderId,
        orderCurrency: 'USD',
        userName: hasUsername ? user.username! : truncateAddress(address),
        userEmail: hasEmail ? user.email! : undefined,
        captureEmail: !hasEmail, // Only prompt if email is not available
        subscription: [
          {
            amount: subscriptionAmount,
            unit: recurrenceUnit,
            interval: 1,
            paymentCount: 2,
          },
        ],
        theme: 'dark',
        postbackUrl: `${env.NEXT_PUBLIC_LLM_BASE_URL}/payments/webhook/oboe/confirm-payin-completed`,
        noBuyCrypto: true,
        onSuccess: handleSuccess,
        onCanceled: handleCanceled,
        onCompleted: handleCompleted,
      });

      // toast.success("Payment widget opened!");
    } catch (error) {
      // handleError(error, "Failed to open payment widget");
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      <div className="flex flex-col gap-y-4 lg:col-span-4">
        <div className="bg-card z-10 flex h-full flex-col gap-y-4 rounded-xl p-6">
          <div className="flex flex-col gap-y-0.5">
            <h4 className="text-foreground text-lg font-light">
              Select Your Plan
            </h4>
            <p className="text-muted-foreground text-sm">
              Upgrade or cancel your plan at any time.
            </p>
          </div>

          <Separator className="bg-border" />

          <div className="flex flex-col gap-y-3">
            <Label className="text-muted-foreground">Plan</Label>

            <Select
              value={selectedPlan}
              onValueChange={(val) => {
                router.replace(
                  `/subscription?plan=${val.toUpperCase()}&period=${selectedBillingPeriod}`
                );
                setSelectedPlan(val as SubscriptionTier);
              }}
            >
              <SelectTrigger className="w-full border border-white/25 sm:w-[300px]">
                <SelectValue placeholder="Select plan" />
              </SelectTrigger>
              <SelectContent>
                {subscriptionPlans.map((plan) => (
                  <SelectItem key={plan.value} value={plan.value}>
                    {plan.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-y-3">
            <Label className="text-muted-foreground">Billing Period</Label>

            <RadioGroup
              defaultValue="MONTHLY"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              value={selectedBillingPeriod}
              onValueChange={(val) => {
                setSelectedBillingPeriod(val as BillingPeriod);
              }}
            >
              <div className="bg-muted text-foreground hover:bg-accent flex items-center justify-between space-x-2 rounded-xl px-3 py-3 transition-colors sm:px-6">
                <div className="flex flex-col gap-y-1">
                  <Label htmlFor="MONTHLY" className="text-foreground">
                    Monthly
                  </Label>
                  <p className="text-muted-foreground text-sm">
                    Pay month-to-month
                  </p>
                </div>
                <RadioGroupItem
                  value="MONTHLY"
                  id="MONTHLY"
                  className="data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                />
              </div>
              <div className="bg-muted text-foreground hover:bg-accent flex items-center justify-between space-x-2 rounded-xl px-3 py-3 transition-colors sm:px-6">
                <div className="flex flex-col gap-y-1">
                  <Label htmlFor="YEARLY" className="text-foreground">
                    Yearly
                  </Label>
                  <p className="text-muted-foreground text-sm">
                    Save 17% anually
                  </p>
                </div>
                <RadioGroupItem
                  value="YEARLY"
                  id="YEARLY"
                  className="data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                />
              </div>
            </RadioGroup>
          </div>
        </div>

        <div className="bg-card z-10 flex h-full flex-col gap-y-4 rounded-xl p-6">
          <div className="flex flex-col gap-y-0.5">
            <h4 className="text-foreground text-lg font-light">Payment Method</h4>
            <p className="text-muted-foreground text-sm">
              Authorize your plan amount and pay directly.
            </p>
          </div>

          <Separator className="bg-border" />

          <div className="flex flex-col gap-y-3">
            <Label className="text-muted-foreground">Payment Token</Label>

            {/* USDC payment token */}
            <div className="border-primary/50 flex items-center gap-2 rounded-lg border px-3 py-2">
              <Coins className="text-primary h-5 w-5" />
              <span className="text-foreground font-medium">USDC</span>
            </div>

            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
              {/* <div className="flex items-center gap-2">
                {isFetchingBalance ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <>
                    {usdcError ? (
                      <span className="text-red-400">{usdcError}</span>
                    ) : (
                      <span>Balance: {formatNumber(Number(usdcBalance))} USDC</span>
                    )}
                  </>
                )}
                {(usdcError || !isFetchingBalance) && (
                  <span
                    className="cursor-pointer text-white transition hover:text-white/80 underline"
                    onClick={() => setRefetchToggle((prev) => !prev)}
                  >
                    Refresh
                  </span>
                )}
              </div> */}

              <div className="bg-muted mb-3 flex items-center justify-between gap-2 rounded-md p-2">
                <span className="text-foreground text-sm">Chain</span>
                {':'}
                <span className="text-primary text-sm font-medium">
                  {chainId
                    ? CHAIN_NAMES[chainId] || `Unknown (${chainId})`
                    : 'Not Connected'}
                </span>
              </div>
            </div>

            <p className="text-foreground text-xs">
              Payment will be processed via Atlos. Amount: ${subscriptionAmount}{' '}
              USDC
            </p>
            {!usdcAddress && (
              <p className="mt-1 text-xs text-red-400">
                ⚠️ USDC is not supported on this chain. Please switch to a
                supported network.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-y-3">
            <Label className="text-muted-foreground">Wallet Address</Label>

            <div className="flex items-center justify-between rounded-lg px-2 py-2 text-sm sm:px-4">
              <div className="flex min-w-0 flex-1 items-center gap-x-2">
                <Wallet className="text-primary h-4 w-4 flex-shrink-0" />
                <p className="text-foreground truncate underline underline-offset-4">
                  {address}
                </p>
              </div>
            </div>
          </div>

          <div className="text-muted-foreground mt-2 text-sm">
            <p>
              ${subscriptionAmount} USDC will be charged via Atlos.{' '}
              {selectedBillingPeriod === 'YEARLY' ? 'Yearly' : 'Monthly'}{' '}
              recurring subscription. You can modify or cancel anytime.
            </p>
          </div>

          {pendingAmount ? (
            <></>
          ) : (
            <Button
              variant={'default'}
              onClick={handlePay}
              className='text-secondary-foreground'
              disabled={isProcessingPayment || fetchingPendingPayment}
            >
              {isProcessingPayment ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Pay & Subscribe
                  <MoveRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-card z-10 flex h-full flex-col gap-y-2 rounded-xl p-4 sm:p-6">
          <h4 className="text-foreground text-lg font-light">Order Summary</h4>

          <div className="flex flex-col gap-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Plan</span>
              <span className="text-foreground">
                {
                  subscriptionPlans.find((plan) => plan.value === selectedPlan)
                    ?.title
                }
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span className="text-foreground">
                {selectedBillingPeriod.charAt(0).toUpperCase() +
                  selectedBillingPeriod.slice(1).toLowerCase()}
              </span>
            </div>
          </div>

          <Separator className="mt-4 bg-border" />

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Due Today</span>
            <span className="text-primary">${subscriptionAmount}</span>
          </div>

          <p className="text-muted-foreground pt-4 text-center text-sm">
            ${subscriptionAmount}{' '}
            {selectedBillingPeriod === 'YEARLY' ? 'per year' : 'per month'}{' '}
            afterwards. Cancel anytime.
          </p>
        </div>
      </div>
    </div>
  );
};
