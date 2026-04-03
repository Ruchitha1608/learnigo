import { useQuery } from "@tanstack/react-query";

interface AuthStatus {
  isAuthenticated: boolean;
  hasAccessToken: boolean;
  hasRefreshToken: boolean;
}

const fetchAuthStatus = async (): Promise<AuthStatus> => {
  const response = await fetch('/api/auth/status');
  if (!response.ok) {
    throw new Error('Failed to check auth status');
  }
  return response.json();
};

/**
 * Hook to check authentication status by verifying if auth cookies exist.
 * This is useful for detecting session expiry on the client side.
 */
const useAuthStatus = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["authStatus"],
    queryFn: fetchAuthStatus,
    enabled,
    staleTime: 0, // Always refetch to get fresh auth status
    refetchOnMount: "always", // Refetch when component mounts (e.g., after login redirect)
    refetchOnWindowFocus: true, // Re-check when user returns to tab
    retry: false, // Don't retry on failure
  });
};

export default useAuthStatus;
