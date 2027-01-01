import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import App from './App';
import ToastProvider from './components/ui/ToastProvider';
import { initializePwa } from './lib/pwa';

import './styles/index.css';
import './styles/toast.css';

initializePwa();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchInterval: false,
      refetchIntervalInBackground: false,
      retry: (failureCount, error) => {
        const status = Number(error?.status ?? error?.response?.status);
        if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
          return false;
        }
        return failureCount < 1;
      },
      retryDelay: 2000,
      networkMode: 'online',
      structuralSharing: true,
    },
    mutations: {
      retry: false,
      networkMode: 'online',
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <ToastProvider />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
