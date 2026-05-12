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
  PlusCircle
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

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden text-foreground hover:bg-white/10"
        onClick={toggleSidebar}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </Button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-45 w-64 glass-card border-none rounded-none md:rounded-r-2xl transform transition-transform duration-300 ease-in-out flex flex-col pt-16 md:pt-8",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Branding */}
        <div className="px-6 mb-10 hidden md:block">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center glow group-hover:scale-110 transition-transform">
              <CreditCard className="text-white" size={24} />
            </div>
            <span className="text-2xl font-extrabold tracking-tight gradient-text">SubDub</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
                  isActive 
                    ? "bg-white/10 text-primary border-r-2 border-primary" 
                    : "text-muted hover:text-foreground hover:bg-white/5"
                )}
              >
                <item.icon size={20} className={cn(
                  "transition-colors",
                  isActive ? "text-primary" : "group-hover:text-foreground"
                )} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <div className="absolute left-0 w-1 h-6 bg-primary rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Floating Call to Action */}
        <div className="p-4 mt-auto">
          <Link href="/subscriptions/new" onClick={() => setIsOpen(false)}>
            <Button className="w-full gradient-bg glow hover:opacity-90 border-none h-12 rounded-xl flex items-center gap-2 shadow-lg shadow-primary/20">
              <PlusCircle size={18} />
              <span className="font-semibold text-sm">New Subscription</span>
            </Button>
          </Link>
        </div>
      </aside>
    </>
  );
}
