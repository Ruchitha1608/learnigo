import { useSwitchChain } from 'wagmi';
import { toast } from 'sonner';

export function useNetworkSwitch() {
  const { switchChain } = useSwitchChain();

  const handleNetworkSwitch = (chainId: number, chainName: string) => {
    try {
      switchChain?.({ chainId });
      toast.success(`Switched to ${chainName}`);
    } catch (error) {
      console.error('Failed to switch network:', error);
      toast.error(
        'Failed to switch network. Please switch manually in your wallet.'
      );
    }
  };

  return { handleNetworkSwitch };
}
