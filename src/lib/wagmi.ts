import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  arbitrum,
  base,
  bsc,
  mainnet,
  polygon,
} from 'wagmi/chains';
import type { Chain } from 'wagmi/chains';

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';

// Export chains for reuse across the app
export const supportedChains: readonly [Chain, ...Chain[]] = [
  mainnet,     // Ethereum
  polygon,     // Polygon
  arbitrum,    // Arbitrum One
  base,        // Base
  bsc,         // Binance Smart Chain
] as const;

// getDefaultConfig automatically infers public RPC providers for all chains
// Add custom transports here if you need private RPC endpoints (Alchemy, Infura, etc.)
export const config = getDefaultConfig({
  appName: 'Generalized AI',
  projectId,
  chains: supportedChains,
  ssr: true,
});