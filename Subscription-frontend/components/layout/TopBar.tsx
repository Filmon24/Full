'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { getInitials } from '@/lib/utils';
import { LogOut, User as UserIcon, Bell, Search } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export default function TopBar() {
  const { user } = useAuthStore();
  const { signout } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-background/85 px-5 backdrop-blur-xl md:px-8">
      <div className="ml-12 md:ml-0">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Workspace</p>
        <h2 className="mt-1 text-xl font-black tracking-tight text-slate-950">Welcome back, {user.name.split(' ')[0]}</h2>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <div className="hidden h-11 items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-medium text-muted lg:flex">
          <Search size={16} /> Quick search
        </div>
        <Button variant="ghost" size="icon" className="relative hidden rounded-full bg-white text-muted shadow-sm hover:text-slate-950 sm:flex">
          <Bell size={19} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-11 w-11 rounded-full bg-slate-950 p-0 text-white shadow-sm transition hover:bg-slate-800">
              <span className="text-sm font-black">{getInitials(user.name)}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="mt-2 w-60 rounded-2xl border-border bg-white shadow-xl" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-bold leading-none text-slate-950">{user.name}</p>
                <p className="truncate text-xs leading-none text-muted">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem className="cursor-pointer gap-2" asChild>
              <a href="/profile">
                <UserIcon size={16} />
                <span>Profile</span>
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer gap-2 text-red-600 focus:bg-red-50 focus:text-red-700" onClick={() => signout()}>
              <LogOut size={16} />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
