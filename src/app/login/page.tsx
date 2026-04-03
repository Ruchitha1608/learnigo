'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, useRef } from 'react';
import { useAtom } from 'jotai';
import { toast } from 'sonner';
import axios from 'axios';
import { signMessage } from '@wagmi/core';

import { cookieAtom, userAtom } from '@/atom';
import { hasAccessToken } from '@/lib/set-cookies';
import { config } from '@/lib/wagmi';
import { EConnectionType } from '@/types/payment';
import { useInvalidateAllQueries } from '@/lib/revalidation';
import { useAppKitAccount, useDisconnect } from '@/hooks/useAppKitCompat';
import { useWallet } from '@solana/wallet-adapter-react';
import { LoginWalletConnectButton } from '@/components/auth/LoginWalletConnectButton';
import useGetUser from '@/hooks/tanstack/user/useGetuser';


export default function LoginPage() {
  const router = useRouter();
  const [, setUser] = useAtom(userAtom);
  const [connecting, setConnecting] = useState(false);
  const [cookies, setCookies] = useAtom(cookieAtom);
  const { disconnect } = useDisconnect();
  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();

  // Track addresses that have failed authentication to prevent re-triggering
  const failedAuthAddresses = useRef<Set<string>>(new Set());
  // Track if authentication is in progress to prevent duplicate calls
  const isAuthenticating = useRef(false);
  // Track if we've already checked the token on this mount to prevent repeated checks
  const hasCheckedToken = useRef(false);

  // EVM wallet hooks
  const { address: evmAddress, isConnected: evmConnected } = useAppKitAccount();

  // Solana wallet hooks
  const {
    publicKey: solanaPublicKey,
    connected: solanaConnected,
    signMessage: solanaSignMessage,
  } = useWallet();

  // Use Solana address if connected, otherwise use EVM address
  const address =
    solanaConnected && solanaPublicKey
      ? solanaPublicKey.toBase58()
      : evmAddress;
  const isConnected = solanaConnected || evmConnected;

  const { data: user } = useGetUser(address);



  useEffect(() => {
    if (!user) return;

    setUser(user);
  }, [user, setUser]);

  const getUserSignMessage = useCallback(async () => {
    try {
      if (!evmAddress) return;

      const messageResponse = await axios.get(
        `/api/sign-message?walletAddress=${encodeURIComponent(evmAddress)}`
      );

      const message: string = messageResponse.data.msg;
      if (!message) {
        toast.error('Something went wrong, please try again later.');
        return;
      }

      const signature = await signMessage(config, {
        message: message,
      });

      const response = await axios.post('/api/create-user', {
        walletAddress: evmAddress,
        signMessage: signature,
        message: message,
        type: EConnectionType.EVM,
      });

      if (!response.data.accessToken || !response.data.refreshToken) {
        toast.error('Failed to authenticate wallet.');
        return;
      }

      setCookies(true);
      invalidateAllPaymentQueries({ walletAddress: evmAddress });
      toast.success('Welcome to Generalized AI!');
    } catch (error: any) {
      // Track this address as failed to prevent re-triggering
      failedAuthAddresses.current.add(evmAddress!);

      // Handle user rejection specifically
      if (
        error?.code === 4001 ||
        error?.message?.includes('User rejected') ||
        error?.message?.includes('rejected')
      ) {
        toast.error('Message signing was cancelled');
      } else {
        toast.error('Wallet Authentication Failed!');
      }

      // Disconnect the wallet so user can try a different one
      disconnect();
    }
  }, [evmAddress, setCookies, disconnect, invalidateAllPaymentQueries]);

  const getSolanaSignMessage = useCallback(async () => {
    try {
      if (!solanaPublicKey || !solanaConnected) {
        // console.log('Solana wallet not connected:', {
        //   solanaPublicKey: !!solanaPublicKey,
        //   solanaConnected,
        // });
        return;
      }

      if (!solanaSignMessage) {
        console.error('Wallet does not support message signing');
        toast.error('This wallet does not support message signing');
        return;
      }

      const solanaAddress = solanaPublicKey.toBase58();

     // console.log('Starting Solana authentication for address:', solanaAddress);

      try {
      //  console.log('Fetching sign message from backend...');
        const messageResponse = await axios.get(
          `/api/sign-message?walletAddress=${encodeURIComponent(solanaAddress)}`
        );

        const message: string = messageResponse.data.msg;
        if (!message) {
          console.error('No message received from backend');
          toast.error('Something went wrong, please try again later.');
          return;
        }

        //console.log('Message received, requesting signature from wallet...');

        // Convert message to Uint8Array for Solana (official approach)
        const encodedMessage = new TextEncoder().encode(message);

        // Sign the message using the wallet's signMessage method
        const signature = await solanaSignMessage(encodedMessage);

        // Convert signature to hex string (backend expects hex format)
        const signatureHex = Buffer.from(signature).toString('hex');

       // console.log('Solana signature obtained (hex), sending to backend...');

        const response = await axios.post('/api/create-user', {
          walletAddress: solanaAddress,
          signMessage: signatureHex,
          message: message,
          type: EConnectionType.SOLANA,
        });

      //  console.log('Backend response received:', response.status);

        if (!response.data.accessToken || !response.data.refreshToken) {
          console.error('Authentication failed: No tokens received');
          toast.error('Failed to authenticate wallet.');
          return;
        }

       // console.log('Authentication successful, setting cookies...');
        setCookies(true);
        invalidateAllPaymentQueries({ walletAddress: solanaAddress });
        toast.success('Welcome to Generalized AI!');
      } catch (signError: any) {
        console.error('Solana signing error:', signError);

        // Track this address as failed to prevent re-triggering
        failedAuthAddresses.current.add(solanaPublicKey.toBase58());

        // Handle specific error types - disconnect wallet so user can try another
        if (
          signError.code === 4001 ||
          signError.message?.includes('User rejected')
        ) {
          toast.error('Message signing was cancelled');
          disconnect();
          return;
        }

        if (
          signError.message?.includes('service worker') ||
          signError.message?.includes('port object') ||
          signError.message?.includes('disconnected')
        ) {
          toast.error('Wallet connection issue. Please refresh and try again.');
          disconnect();
          return;
        }

        // Generic error - also disconnect
        toast.error('Failed to sign message. Please try again.');
        disconnect();
      }
    } catch (error) {
      console.error('Solana authentication error:', error);
      toast.error('Solana Authentication Failed!');
      // Also disconnect on outer catch
      disconnect();
    }
  }, [
    solanaPublicKey,
    solanaConnected,
    solanaSignMessage,
    setCookies,
    invalidateAllPaymentQueries,
    disconnect,
  ]);

  useEffect(() => {
    const handleOpenSignMessage = async () => {
      // Priority: Solana wallet takes precedence if connected
      // This prevents Solana addresses from being treated as EVM addresses
      const hasSolanaWallet = solanaConnected && solanaPublicKey;
      const hasEvmWallet = evmConnected && evmAddress;

      // Get the current wallet address for tracking
      const currentAddress = hasSolanaWallet
        ? solanaPublicKey.toBase58()
        : evmAddress;

      // Check if either wallet is connected
      if (!hasSolanaWallet && !hasEvmWallet) {
        return;
      }

      // Skip if already authenticating (prevents duplicate calls)
      if (isAuthenticating.current) {
        return;
      }

      // Skip if we've already checked the token on this wallet connection
      if (hasCheckedToken.current) {
        return;
      }

      // Skip if this address previously failed authentication
      if (currentAddress && failedAuthAddresses.current.has(currentAddress)) {
        return;
      }

      try {
        isAuthenticating.current = true;
        hasCheckedToken.current = true;
        setConnecting(true);

        const accessToken = await hasAccessToken();

        if (accessToken) {
          setCookies(true);
          return;
        }

        // Prioritize Solana wallet if both are somehow connected
        if (hasSolanaWallet) {
          await getSolanaSignMessage();
        }
        // Otherwise authenticate with EVM wallet
        else if (hasEvmWallet) {
          await getUserSignMessage();
        }
      } catch (error) {
        console.error('Authentication flow error:', error);
        toast.error('Failed to authenticate wallet.');
      } finally {
        setConnecting(false);
        isAuthenticating.current = false;
      }
    };

    void handleOpenSignMessage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evmConnected, evmAddress, solanaConnected, solanaPublicKey]);

  // Clear failed addresses and reset token check when wallet disconnects (so user can retry with same wallet)
  useEffect(() => {
    if (!evmConnected && !solanaConnected) {
      // Both wallets disconnected, clear the failed addresses set and reset token check
      failedAuthAddresses.current.clear();
      hasCheckedToken.current = false;
    }
  }, [evmConnected, solanaConnected]);

  // Redirect to home if already connected with valid session
  useEffect(() => {
    const checkAuth = async () => {
      if (isConnected && cookies) {
        const accessToken = await hasAccessToken();
        if (accessToken) {
          router.push('/');
        }
      }
    };
    void checkAuth();
  }, [isConnected, cookies, router]);

  return (
    <div className="flex h-screen w-full" style={{
      backgroundImage: 'url("/login/bg.svg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }}>
      {/* Left Side - Content */}
      <div className=" flex w-full flex-col items-center justify-center px-8 lg:w-1/2">
        <div className="flex max-w-md flex-col items-center space-y-8 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl">
              <Image
                src="/generalized-logo.svg"
                alt="Generalized Logo"
                width={96}
                height={96}
              />
            </div>
            <span className="text-2xl sm:text-4xl font-bold font-bricolage text-foreground whitespace-nowrap">Generalized AI</span>
          </div>

          {/* Heading */}
          <div className="space-y-3">
            <h1
              className="text-foreground text-4xl font-medium tracking-tight"
            >
             Learning begins the 
              <br />
              moment you start.
            </h1>

            <p className='text-neutral-600'>A course is being created—entirely <br /> from your command.</p>
           
          </div>

          {/* Connect Wallet Button */}
          <LoginWalletConnectButton isConnecting={connecting} />
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden items-center justify-center p-2 lg:flex lg:w-1/2">
        <div className="relative h-[95%] border border-black w-full overflow-hidden rounded-xl">
          <Image
            src="/login/right.svg"
            alt="AI Course Companion"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}
