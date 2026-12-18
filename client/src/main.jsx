
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import App from './App';
import ToastProvider from './components/ui/ToastProvider';

import './styles/index.css';
import './styles/toast.css';

// Optimized global query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep data fresh for 2 minutes
      staleTime: 2 * 60 * 1000,

      // Retain inactive cache for 10 minutes
      gcTime: 10 * 60 * 1000,

      // Prevent unnecessary API requests
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,

      // Disable default automatic polling
      refetchInterval: false,
      refetchIntervalInBackground: false,

      // Smart retry handling
      retry: (failureCount, error) => {
        const status = Number(
          error?.status ?? error?.response?.status
        );

        // Do not retry permanent client errors
        if (
          status >= 400 &&
          status < 500 &&
          status !== 408 &&
          status !== 429
        ) {
          return false;
        }

        // Retry temporary failures once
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

// Initialize ResearchFlow application
ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <ToastProvider />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
