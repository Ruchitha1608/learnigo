/**
 * Utility function to handle blockchain transaction errors and provide user-friendly messages
 */
export function handleBlockchainError(error: any): string {
  const errorMessage = error?.message || error?.toString() || '';
  
  // User rejection errors (including specific viem/MetaMask patterns)
  if (
    errorMessage.includes('User rejected') ||
    errorMessage.includes('user rejected') ||
    errorMessage.includes('User denied') ||
    errorMessage.includes('user denied') ||
    errorMessage.includes('MetaMask Tx Signature: User denied') ||
    errorMessage.includes('Transaction was rejected') ||
    errorMessage.includes('Request Arguments:') || // viem error format
    errorMessage.includes('Details: MetaMask Tx Signature: User denied') ||
    errorMessage.includes('Version: viem@') // viem specific error
  ) {
    return 'Transaction cancelled by user';
  }
  
  // Insufficient funds errors
  if (
    errorMessage.includes('insufficient funds') ||
    errorMessage.includes('Insufficient') ||
    errorMessage.includes('not enough balance')
  ) {
    return 'Insufficient funds for transaction';
  }
  
  // Gas related errors
  if (
    errorMessage.includes('gas') ||
    errorMessage.includes('Gas')
  ) {
    return 'Transaction failed due to gas issues. Please try again with higher gas limit.';
  }
  
  // Network errors
  if (
    errorMessage.includes('network') ||
    errorMessage.includes('Network') ||
    errorMessage.includes('RPC')
  ) {
    return 'Network error. Please check your connection and try again.';
  }
  
  // Contract errors
  if (
    errorMessage.includes('execution reverted') ||
    errorMessage.includes('contract')
  ) {
    return 'Transaction failed. Please check the contract and try again.';
  }
  
  // Wallet connection errors
  if (
    errorMessage.includes('wallet') ||
    errorMessage.includes('Wallet') ||
    errorMessage.includes('not connected')
  ) {
    return 'Wallet connection error. Please reconnect your wallet and try again.';
  }
  
  // Default fallback for unknown errors
  return 'Transaction failed. Please try again.';
}