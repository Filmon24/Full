import React from 'react';
import { LucideIcon, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
  className?: string;
}

export default function EmptyState({
  icon: Icon = Search,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex min-h-[360px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-border bg-white/80 p-10 text-center shadow-sm',
        className
      )}
    >
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary ring-1 ring-primary/10">
        <Icon size={30} />
      </div>
      <h3 className="text-2xl font-black tracking-tight text-slate-950">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">{description}</p>
      {action && (
        <Button asChild className="mt-8 h-11 rounded-full bg-primary px-6 font-bold text-white hover:bg-primary-hover">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  );
}
