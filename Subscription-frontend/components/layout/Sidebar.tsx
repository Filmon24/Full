'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CreditCard,
  Building2,
  User,
  Menu,
  X,
  PlusCircle,
  WalletCards,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Subscriptions', icon: CreditCard, href: '/subscriptions' },
  { label: 'Organisation', icon: Building2, href: '/organisation' },
  { label: 'Profile', icon: User, href: '/profile' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 rounded-full bg-white shadow-sm md:hidden"
        onClick={() => setIsOpen((value) => !value)}
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </Button>

      {isOpen && <div className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-45 flex w-72 flex-col border-r border-border bg-white/90 px-4 py-6 shadow-2xl shadow-slate-200/80 backdrop-blur-xl transition-transform duration-300 md:static md:z-auto md:translate-x-0 md:shadow-none',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2" onClick={() => setIsOpen(false)}>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
            <WalletCards size={22} />
          </div>
          <div>
            <p className="text-xl font-black tracking-tight text-slate-950">SubDub</p>
            <p className="text-xs font-semibold text-muted">Subscription OS</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition',
                  isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted hover:bg-slate-100 hover:text-slate-950'
                )}
              >
                <item.icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="rounded-3xl border border-border bg-slate-50 p-4">
          <p className="text-sm font-black text-slate-950">Track a new service</p>
          <p className="mt-1 text-xs leading-5 text-muted">Add renewal date, owner, and payment method.</p>
          <Button asChild className="mt-4 h-11 w-full rounded-full bg-slate-950 font-bold text-white hover:bg-slate-800">
            <Link href="/subscriptions/new" onClick={() => setIsOpen(false)} className="flex items-center gap-2">
              <PlusCircle size={17} /> New Subscription
            </Link>
          </Button>
        </div>
      </aside>
    </>
  );
}
