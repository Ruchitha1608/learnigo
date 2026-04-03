'use client';
import {
  getBalance,
  writeContract,
  waitForTransactionReceipt,
} from '@wagmi/core';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { handleBlockchainError } from '@/lib/utils/blockchainErrorHandler';
import { useEffect, useState } from 'react';
import { useAccount, useConfig } from 'wagmi';
import { type Address, erc20Abi, formatUnits } from 'viem';
import { Loader2, MoveRight, Wallet, Coins } from 'lucide-react';

// Solana imports
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction } from '@solana/web3.js';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useInvalidateAllQueries } from '@/lib/revalidation';
import useCreateAtlosInvoice from '@/hooks/tanstack/payments/useCreateAtlosInvoice';
import useListAtlosAssets from '@/hooks/tanstack/payments/useListAtlosAssets';
import useCreateAtlosPayment from '@/hooks/tanstack/payments/useCreateAtlosPayment';
import { useWalletConnection } from '@/hooks/useWalletConnection';
// import { AtlosAsset, AtlosBlockchain } from "~/types/payment";
import { tokenService } from '@/lib/tokenService';
import { useBlockchainSelection } from '@/hooks/useBlockchainSelection';
import { BlockchainSelector } from './BlockchainSelector';

import { formatNumber } from '@/lib/utils';
import type {
  AtlosAsset,
  AtlosBlockchain,
  AtlosInvoiceResponse,
} from '@/types/payment';
import { env } from '@/env';
import { USDC_ADDRESSES, USDC_E_ADDRESSES } from '@/constant/blockchain';
import { CREDIT_OPTIONS } from '@/constant/plan';
import { CREDIT_PER_DOLLAR_TOP_UP, MIN_AMOUNT_USDC } from '@/constant/wallet';


// Constants
const MIN_CREDITS = CREDIT_PER_DOLLAR_TOP_UP;

// Solana USDC mint address (mainnet)
const SOLANA_USDC_MINT = new PublicKey(
  env.NEXT_PUBLIC_SOLANA_USDC_ADDRESS ||
    'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
); // USDC mainnet

export const TopUpForm = () => {
  const router = useRouter();
  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();

  // Use our reusable wallet connection hook
  const {
    isWalletConnected,
    walletAddress,
    isEVMConnected,
    isSolanaConnected,
    evmAddress,
  } = useWalletConnection();

  // Blockchain selection hook
  const {
    selectedBlockchain,
    setSelectedBlockchain,
    availableBlockchains,
    isBlockchainCompatible,
    needsNetworkSwitch,
  } = useBlockchainSelection();

  // EVM wallet hooks
  const { chainId } = useAccount();
  const wagmiConfig = useConfig();

  // Solana wallet hooks
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();

  const [amount, setAmount] = useState('');
  const [credits, setCredits] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [usdcBalance, setUsdcBalance] = useState('0.00');
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [refetchToggle, setRefetchToggle] = useState(false);

  const createInvoice = useCreateAtlosInvoice();
  const listAssets = useListAtlosAssets();
  const createPayment = useCreateAtlosPayment();

  // Determine current address
  const currentAddress = walletAddress;

  // Get USDC address for selected blockchain (EVM only)
  const usdcAddress =
    selectedBlockchain?.isEvm && selectedBlockchain.chainId
      ? USDC_ADDRESSES[selectedBlockchain.chainId]
      : null;

  // Fetch USDC balance for current chain/network
  // Fetch USDC balance for current chain/network with debounce to prevent infinite loops
  useEffect(() => {
    // Debounce the balance fetching to prevent rapid successive calls
    const timeoutId = setTimeout(async () => {
      if (!currentAddress) {
        setUsdcBalance('0.00');
        setIsLoadingBalance(false);
        return;
      }

      if (isLoadingBalance) return; // Prevent concurrent requests

      setIsLoadingBalance(true);

      try {
        if (
          isEVMConnected &&
          evmAddress &&
          usdcAddress &&
          selectedBlockchain?.chainId
        ) {
          // EVM balance fetching
          const { value, decimals } = await getBalance(wagmiConfig, {
            address: evmAddress as Address,
            token: usdcAddress as Address,
          });

          let totalBalance = value;

          // If chain has bridged USDC.e, fetch that balance too
          const usdcEAddress = USDC_E_ADDRESSES[selectedBlockchain.chainId];
          if (usdcEAddress) {
            const bridgedBalance = await getBalance(wagmiConfig, {
              address: evmAddress as Address,
              token: usdcEAddress as Address,
            });

            totalBalance = value + bridgedBalance.value;
          }

          const balance = formatUnits(totalBalance, decimals);
          setUsdcBalance(balance);
        } else if (isSolanaConnected && publicKey) {
          // Solana balance fetching using tokenService (avoids 403 errors)
          try {
            const balance = await tokenService.checkUserATABalance(
              connection,
              publicKey.toBase58()
            );

            // Convert from raw units (6 decimals) to display format
            const formattedBalance = Number(balance) / Math.pow(10, 6);
            setUsdcBalance(formattedBalance.toFixed(6));
          } catch (error) {
            console.error('Error fetching Solana USDC balance:', error);
            setUsdcBalance('0.00');
          }
        }
      } catch (error) {
        console.error('Error fetching USDC balance:', error);
        setUsdcBalance('0.00');
      } finally {
        setIsLoadingBalance(false);
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timeoutId);
  }, [currentAddress, refetchToggle, selectedBlockchain]);

  const handlePay = async () => {
    if (!isWalletConnected || !currentAddress) {
      toast.error('Please connect your EVM or Solana wallet first');
      return;
    }

    if (!selectedBlockchain) {
      toast.error('Please select a blockchain');
      return;
    }

    if (!isBlockchainCompatible) {
      toast.error(
        'Selected blockchain is not compatible with your connected wallet'
      );
      return;
    }

    if (needsNetworkSwitch) {
      toast.error('Please switch to the correct network first');
      return;
    }

    if (isEVMConnected && !usdcAddress) {
      toast.error('USDC is not supported on the selected blockchain');
      return;
    }

    if (parseFloat(amount) < MIN_AMOUNT_USDC) {
      toast.error(`Minimum amount is ${MIN_AMOUNT_USDC} USDC`);
      return;
    }

    // Check USDC balance
    const currentBalance = parseFloat(usdcBalance);
    if (currentBalance < parseFloat(amount)) {
      toast.error(
        `Insufficient USDC balance. You have ${formatNumber(currentBalance)} USDC but need ${parseFloat(amount).toFixed(2)} USDC.`,
        { duration: 5000 }
      );
      return;
    }

    try {
      setIsPaying(true);

      // Step 1: Create invoice
      const invoiceResponse: AtlosInvoiceResponse =
        await createInvoice.mutateAsync({
          orderAmount: parseFloat(amount),
        });

      // Step 2: List assets
      const assetsResponse = await listAssets.mutateAsync({
        orderAmount: parseFloat(amount),
      });

      // Find USDC asset
      const usdcAsset: AtlosAsset | undefined = assetsResponse.find(
        (asset: AtlosAsset) => asset.Code === 'usdc'
      );
      if (!usdcAsset) {
        throw new Error('USDC asset not found');
      }

      // Step 3: Create Atlos payment using selected blockchain
      let paymentResponse;
      if (isEVMConnected && selectedBlockchain.isEvm) {
        const evmBlockchain: AtlosBlockchain | undefined =
          usdcAsset.Blockchains.find(
            (blockchain: AtlosBlockchain) =>
              blockchain.Code === selectedBlockchain.code
          );
        if (!evmBlockchain) {
          throw new Error(
            `${selectedBlockchain.name} blockchain not found for USDC`
          );
        }

        paymentResponse = await createPayment.mutateAsync({
          invoiceId: invoiceResponse.Id,
          assetCode: 'usdc',
          blockchainCode: selectedBlockchain.code,
        });
      } else if (isSolanaConnected && !selectedBlockchain.isEvm) {
        const solanaBlockchain: AtlosBlockchain | undefined =
          usdcAsset.Blockchains.find(
            (blockchain: AtlosBlockchain) =>
              blockchain.Code === selectedBlockchain.code
          );
        if (!solanaBlockchain) {
          throw new Error(
            `${selectedBlockchain.name} blockchain not found for USDC`
          );
        }

        paymentResponse = await createPayment.mutateAsync({
          invoiceId: invoiceResponse.Id,
          assetCode: 'usdc',
          blockchainCode: selectedBlockchain.code,
        });
      }

      if (!paymentResponse) {
        throw new Error('Failed to create payment');
      }

      // Step 4: Send transaction
      if (isEVMConnected) {
        await handleEvmPayment(paymentResponse);
      } else if (isSolanaConnected) {
        await handleSolanaPayment(paymentResponse);
      }

      invalidateAllPaymentQueries({ walletAddress: currentAddress });
      toast.success(
        'Payment successful! Thank you for your top-up. Please wait a moment as your credits are being updated.'
      );
      router.push('/usage');
    } catch (error) {
      console.error('Payment error:', error);
      const userFriendlyMessage = handleBlockchainError(error);
      toast.error(userFriendlyMessage);
    } finally {
      setIsPaying(false);
    }
  };

  const handleEvmPayment = async (paymentResponse: any) => {
    try {
      if (!usdcAddress || !evmAddress) {
        throw new Error('EVM wallet not connected or USDC not supported');
      }

      const hash = await writeContract(wagmiConfig, {
        address: usdcAddress as Address,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [
          paymentResponse.RecipientAddress as Address,
          BigInt(paymentResponse.Amount),
        ],
      });

      const receipt = await waitForTransactionReceipt(wagmiConfig, { hash });

      if (receipt.status !== 'success') {
        throw new Error('EVM transaction failed');
      }
    } catch (error) {
      // Re-throw with better error handling
      throw error;
    }
  };

  const handleSolanaPayment = async (paymentResponse: any) => {
    if (!publicKey || !sendTransaction) {
      throw new Error('Solana wallet not connected');
    }

    try {
      // Use tokenService for the transfer (avoids getAccountInfo 403 errors)
      const walletProvider = {
        publicKey,
        signMessage: async (message: Uint8Array, encoding: string) => {
          // This is not used in our transfer function
          throw new Error('signMessage not implemented');
        },
        signAndSendTransaction: async (transaction: Transaction) => {
          return await sendTransaction(transaction, connection);
        },
      };

      const signature = await tokenService.transferUSDC(
        connection,
        walletProvider,
        paymentResponse.RecipientAddress,
        BigInt(paymentResponse.Amount)
      );

     // console.log('Solana transaction confirmed:', signature);
    } catch (error) {
      console.error('Solana payment error:', error);
      // Use the blockchain error handler for consistent error messages
      const userFriendlyMessage = handleBlockchainError(error);
      throw new Error(userFriendlyMessage);
    }
  };

  const handleCreditsChange = (value: string) => {
    if (parseFloat(value) < 0) {
      return;
    }

    const correspondingAmount = parseFloat(value) / CREDIT_PER_DOLLAR_TOP_UP;

    setAmount(correspondingAmount.toFixed(6));
    setCredits(value);
  };

  const handleAmountChange = (value: string) => {
    if (parseFloat(value) < 0) {
      return;
    }

    // Prevent more than 6 decimals
    const decimalIndex = value.indexOf('.');
    if (decimalIndex !== -1 && value.length - decimalIndex - 1 > 6) {
      return;
    }

    const parsedValue = parseFloat(value);

    setAmount(value);
    setCredits((parsedValue * CREDIT_PER_DOLLAR_TOP_UP).toString());
  };

  return (
    <div className="flex flex-col gap-y-4">
      <div className="bg-card z-10 flex flex-col gap-y-4 rounded-lg p-4 sm:p-6">
        <div className="flex flex-col gap-y-0.5">
          <h4 className="text-foreground text-lg font-light">
            Choose your credit top-up amount
          </h4>
          <p className="text-muted-foreground text-sm">
            Simple top-up, instant credits.
          </p>
        </div>

        <Separator className="bg-border" />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-y-2">
            <p className="text-muted-foreground text-sm">
              Amount:{' '}
              <span className="text-primary">
                (Minimum {MIN_AMOUNT_USDC} USDC)
              </span>
            </p>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Enter Amount"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="placeholder:text-muted-foreground text-foreground flex-1 border-border focus:border-primary focus:ring-primary"
              />
              <div className="flex items-center gap-1">
                <Coins className="text-primary h-4 w-4" />
                <span className="text-foreground font-medium">USDC</span>
              </div>
            </div>

            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span>Balance: {formatNumber(Number(usdcBalance))} USDC</span>
                <span
                  className="text-primary hover:text-primary/80 cursor-pointer underline transition"
                  onClick={() => setRefetchToggle((prev) => !prev)}
                >
                  Refresh
                </span>
              </div>

              <div className="bg-muted mb-3 flex items-center justify-between gap-2 rounded-md p-2">
                <span className="text-foreground text-sm">Network</span>
                {':'}
                <span className="text-primary text-sm font-medium">
                  {selectedBlockchain?.name || 'Not Selected'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-y-2">
            <BlockchainSelector
              selectedBlockchain={selectedBlockchain}
              availableBlockchains={availableBlockchains}
              onBlockchainSelect={setSelectedBlockchain}
              needsNetworkSwitch={needsNetworkSwitch}
              disabled={isPaying}
            />
          </div>

          <div className="flex flex-col gap-y-2">
            <p className="text-muted-foreground text-sm">
              Credits:{' '}
              <span className="text-primary">(Minimum {MIN_CREDITS})</span>
            </p>
            <Input
              type="number"
              placeholder="Enter Credits"
              value={credits}
              onChange={(e) => handleCreditsChange(e.target.value)}
              className="placeholder:text-muted-foreground text-foreground border-border focus:border-primary focus:ring-primary"
            />

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {CREDIT_OPTIONS.map((option) => (
                <div
                  key={option}
                  onClick={() => handleCreditsChange(option.toString())}
                  className="bg-muted text-foreground hover:bg-accent cursor-pointer rounded-lg px-3 py-1 text-sm transition sm:px-4"
                >
                  {option.toLocaleString()}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="bg-card z-10 flex h-full flex-col gap-y-2 rounded-xl p-4 sm:p-6">
          <h4 className="text-foreground text-lg font-light">Order Summary</h4>

          <div className="flex flex-col gap-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="text-foreground">
                $
                {isNaN(parseFloat(amount))
                  ? '0.00'
                  : parseFloat(amount).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Credits</span>
              <span className="text-foreground">
                {isNaN(parseFloat(credits))
                  ? '0.00'
                  : parseFloat(credits).toLocaleString()}
              </span>
            </div>
          </div>

          <Separator className="bg-border mt-4" />

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Amount Due</span>
            <span className="text-primary">
              $
              {isNaN(parseFloat(amount))
                ? '0.00'
                : parseFloat(amount).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-card z-10 flex h-full flex-col gap-y-4 rounded-xl p-4 sm:p-6">
          <div className="flex flex-col gap-y-0.5">
            <h4 className="text-foreground text-lg font-light">Payment Method</h4>
            <p className="text-muted-foreground text-sm">
              {isEVMConnected
                ? 'Pay with USDC on EVM networks.'
                : isSolanaConnected
                  ? 'Pay with USDC on Solana mainnet.'
                  : 'Connect an EVM or Solana wallet to continue.'}
            </p>
          </div>

          <Separator className="bg-border" />

          <div className="flex flex-col gap-y-3">
            <Label className="text-muted-foreground">Wallet Address</Label>
            <div className="bg-muted flex flex-col gap-2 rounded-lg px-4 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-x-2">
                <Wallet className="h-4 w-4 shrink-0" />
                <p
                  className="text-primary truncate underline underline-offset-4"
                  style={{
                    maxWidth: '100%',
                  }}
                >
                  {currentAddress
                    ? `${currentAddress.slice(0, 6)}...${currentAddress.slice(-4)}`
                    : 'No wallet connected'}
                </p>
              </div>
            </div>
          </div>

          <Button
            variant={'default'}
            onClick={handlePay}
            disabled={
              isPaying ||
              !isWalletConnected ||
              !currentAddress ||
              !selectedBlockchain ||
              !isBlockchainCompatible ||
              needsNetworkSwitch ||
              (isEVMConnected && !usdcAddress) ||
              parseFloat(amount) < MIN_AMOUNT_USDC
            }
            className="w-full sm:w-auto text-secondary-foreground"
          >
            {isPaying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : !isWalletConnected ? (
              'Connect Wallet First'
            ) : !selectedBlockchain ? (
              'Select Blockchain'
            ) : !isBlockchainCompatible ? (
              'Incompatible Blockchain'
            ) : needsNetworkSwitch ? (
              'Switch Network First'
            ) : (
              <>
                Pay
                <MoveRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
