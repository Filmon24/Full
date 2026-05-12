import React from 'react';
import Link from 'next/link';
import { WalletCards } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
              <WalletCards size={22} />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-950">SubDub</span>
          </Link>
          {children}
        </div>
      </section>

      <aside className="relative hidden overflow-hidden border-l border-border bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">Recurring spend, simplified</p>
          <h1 className="mt-6 max-w-xl text-5xl font-black tracking-tight">Know what renews before it renews.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            A focused workspace for personal and team subscriptions, reminders, and billing visibility.
          </p>
        </div>
        <div className="relative grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          {['Clean dashboards', 'Organisation billing', 'Renewal reminders'].map((item) => (
            <div key={item} className="flex items-center justify-between border-b border-white/10 pb-4 last:border-0 last:pb-0">
              <span className="font-semibold text-slate-200">{item}</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-blue-200">Included</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
