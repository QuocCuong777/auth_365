import { useEffect, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router-dom';
import { useAuthStore } from '@/features/auth';
import { registerUnauthorizedHandler } from '@/shared/lib/axios';
import { queryClient } from '@/shared/lib/queryClient';

export function AppProviders({ children }: { children: ReactNode }) {
  const hydrateSession = useAuthStore((s) => s.hydrateSession);
  const forceLogout = useAuthStore((s) => s.forceLogout);

  useEffect(() => {
    registerUnauthorizedHandler(forceLogout);
    void hydrateSession();
  }, [forceLogout, hydrateSession]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
