import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-4xl font-extrabold gradient-text tracking-tight mb-2">SubDub</h1>
          <p className="text-muted text-sm text-center">Master your subscriptions, simplify your life.</p>
        </div>
        {children}
      </div>
    </div>
  );
}
