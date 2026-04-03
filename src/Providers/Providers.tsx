import { Provider as JotaiProvider } from 'jotai';
import { unstable_noStore as noStore } from 'next/cache';

export const Providers = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  noStore();

  return <JotaiProvider>{children}</JotaiProvider>;
};
