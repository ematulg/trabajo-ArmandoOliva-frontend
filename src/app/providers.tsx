import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useMemo } from 'react';

const qc = new QueryClient();

export function AppProviders({ children }: { children: ReactNode }) {
  const client = useMemo(() => qc, []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
