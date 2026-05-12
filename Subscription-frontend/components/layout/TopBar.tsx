'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { getInitials } from '@/lib/utils';
import { LogOut, User as UserIcon, Bell } from 'lucide-react';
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
    <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-8 border-b border-white/5 sticky top-0 bg-background/80 backdrop-blur-xl z-30">
      <div className="flex flex-col">
        <h2 className="text-sm font-medium text-muted">Welcome back,</h2>
        <p className="text-lg font-bold gradient-text">{user.name}</p>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Notifications Stub */}
        <Button variant="ghost" size="icon" className="text-muted hover:text-foreground hover:bg-white/5 rounded-full relative hidden sm:flex">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full animate-pulse" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 md:h-12 md:w-12 rounded-full p-0 flex items-center justify-center gradient-bg glow hover:scale-105 transition-transform border-none">
              <span className="text-white font-bold text-sm md:text-base">{getInitials(user.name)}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 glass-card border-white/10 mt-2" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold leading-none">{user.name}</p>
                <p className="text-xs leading-none text-muted truncate">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="cursor-pointer hover:bg-white/5 gap-2" asChild>
              <a href="/profile">
                <UserIcon size={16} />
                <span>Profile</span>
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-400/10 gap-2"
              onClick={() => signout()}
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
