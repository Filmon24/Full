'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { queryClient } from '@/lib/queryClient';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <title>SubDub — Subscription Management</title>
        <meta name="description" content="SubDub: Track subscriptions, get renewal reminders, and manage team billing — all in one place." />
      </head>
      <body className="bg-background text-foreground antialiased">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#ffffff',
                  color: '#111827',
                  border: '1px solid rgba(15,23,42,0.1)',
                  borderRadius: '12px',
                  fontSize: '14px',
                },
                success: { iconTheme: { primary: '#2563eb', secondary: '#ffffff' } },
                error: { iconTheme: { primary: '#dc2626', secondary: '#ffffff' } },
              }}
            />
          </TooltipProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
