import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export default function StatsCard({
  label,
  value,
  icon: Icon,
  description,
  trend,
  className,
}: StatsCardProps) {
  return (
    <Card className={cn('group border-border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-200/70', className)}>
      <CardContent className="p-6">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10 transition group-hover:bg-primary group-hover:text-white">
            <Icon size={22} />
          </div>
          {trend && (
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-bold',
                trend.isUp ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              )}
            >
              {trend.isUp ? '+' : '-'}{trend.value}%
            </span>
          )}
        </div>

        <p className="text-sm font-semibold text-muted">{label}</p>
        <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{value}</h3>
        {description && <p className="mt-3 text-sm leading-6 text-muted">{description}</p>}
      </CardContent>
    </Card>
  );
}
