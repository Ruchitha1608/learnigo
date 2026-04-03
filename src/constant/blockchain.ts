import { env } from "@/env";

export interface SupportedBlockchain {
  code: string;
  name: string;
  chainId: number | null;
  isEvm: boolean;
  decimals: number;
  usdcAddress?: string;
  usdcEAddress?: string; // Bridged USDC.e address
  icon?: string;
}

// Supported blockchains based on the provided configuration
export const SUPPORTED_BLOCKCHAINS: SupportedBlockchain[] = [
  {
    code: "eth",
    name: "Ethereum",
    chainId: 1,
    isEvm: true,
    decimals: 6,
    usdcAddress: env.NEXT_PUBLIC_USDC_ADDRESS_ETH || "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // Ethereum USDC
  },
  {
    code: "bsc",
    name: "Binance Smart Chain",
    chainId: 56,
    isEvm: true,
    decimals: 18,
    usdcAddress: env.NEXT_PUBLIC_USDC_ADDRESS_BSC || "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
  },
  {
    code: "pgn",
    name: "Polygon",
    chainId: 137,
    isEvm: true,
    decimals: 6,
    usdcAddress: env.NEXT_PUBLIC_USDC_ADDRESS_POLYGON || "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
    usdcEAddress: env.NEXT_PUBLIC_USDCE_ADDRESS_POLYGON || "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174", // Polygon USDC.e
  },
  {
    code: "arb",
    name: "Arbitrum One",
    chainId: 42161,
    isEvm: true,
    decimals: 6,
    usdcAddress: env.NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM || "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", // Arbitrum USDC
    usdcEAddress: env.NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM || "0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8", // Arbitrum USDC.e
  },
  {
    code: "base",
    name: "Base",
    chainId: 8453,
    isEvm: true,
    decimals: 6,
    usdcAddress: env.NEXT_PUBLIC_USDC_ADDRESS_BASE || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    usdcEAddress: env.NEXT_PUBLIC_USDCE_ADDRESS_BASE || "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA", // Base USDbC (bridged)
  },
  {
    code: "sol",
    name: "Solana",
    chainId: null,
    isEvm: false,
    decimals: 6,
  },
];

// Helper functions
export const getBlockchainByCode = (code: string): SupportedBlockchain | undefined => {
  return SUPPORTED_BLOCKCHAINS.find(blockchain => blockchain.code === code);
};

export const getBlockchainByChainId = (chainId: number): SupportedBlockchain | undefined => {
  return SUPPORTED_BLOCKCHAINS.find(blockchain => blockchain.chainId === chainId);
};

export const getEvmBlockchains = (): SupportedBlockchain[] => {
  return SUPPORTED_BLOCKCHAINS.filter(blockchain => blockchain.isEvm);
};

export const getSolanaBlockchain = (): SupportedBlockchain | undefined => {
  return SUPPORTED_BLOCKCHAINS.find(blockchain => blockchain.code === "sol");
};

// Legacy mappings for backward compatibility
export const USDC_ADDRESSES: Record<number, string> = {
  1: env.NEXT_PUBLIC_USDC_ADDRESS_ETH || "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // Ethereum USDC
  137: env.NEXT_PUBLIC_USDC_ADDRESS_POLYGON || "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  42161: env.NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM || "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
  8453: env.NEXT_PUBLIC_USDC_ADDRESS_BASE || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  56: env.NEXT_PUBLIC_USDC_ADDRESS_BSC || "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
};

export const USDC_E_ADDRESSES: Record<number, string> = {
  42161: env.NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM || "0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8", // Arbitrum USDC.e
  137: env.NEXT_PUBLIC_USDCE_ADDRESS_POLYGON || "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174", // Polygon USDC.e
  8453: env.NEXT_PUBLIC_USDCE_ADDRESS_BASE || "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA", // Base USDbC (bridged)
};

export const CHAIN_NAMES: Record<number, string> = {
  1: "Ethereum",
  137: "Polygon",
  42161: "Arbitrum One",
  8453: "Base",
  56: "BNB Smart Chain",
};

// Chain icons mapping by chain ID
export const CHAIN_ICONS: Record<number, string> = {
  1: "/chains/ethereum.svg",
  137: "/chains/polygon.svg",
  56: "/chains/bsc.svg",
  8453: "/chains/base.svg",
  42161: "/chains/arbitrum-one.svg",
};

// Helper function to get chain icon by chain ID or network name
export const getChainIcon = (networkIdOrName: number | string | undefined): string => {
  if (typeof networkIdOrName === 'number') {
    return CHAIN_ICONS[networkIdOrName] || "/chains/ethereum.svg";
  }
  
  if (!networkIdOrName) return "/chains/ethereum.svg";
  
  const normalizedName = networkIdOrName.toLowerCase();
  if (normalizedName.includes("base")) return "/chains/base.svg";
  if (normalizedName.includes("polygon") || normalizedName.includes("matic")) return "/chains/polygon.svg";
  if (normalizedName.includes("bnb") || normalizedName.includes("bsc") || normalizedName.includes("binance")) return "/chains/bsc.svg";
  if (normalizedName.includes("arbitrum")) return "/chains/arbitrum-one.svg";
  if (normalizedName.includes("ethereum") || normalizedName.includes("eth")) return "/chains/ethereum.svg";
  if (normalizedName.includes("solana")) return "/chains/solana.svg";
  
  return "/chains/ethereum.svg";
};