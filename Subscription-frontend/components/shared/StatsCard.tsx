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
  className 
}: StatsCardProps) {
  return (
    <Card className={cn("glass-card border-none hover-lift overflow-hidden relative group", className)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 text-primary group-hover:gradient-bg group-hover:text-white transition-all duration-300">
            <Icon size={24} />
          </div>
          {trend && (
            <span className={cn(
              "text-xs font-bold px-2 py-1 rounded-lg",
              trend.isUp ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
            )}>
              {trend.isUp ? '+' : '-'}{trend.value}%
            </span>
          )}
        </div>
        
        <div>
          <p className="text-sm font-medium text-muted mb-1">{label}</p>
          <h3 className="text-2xl font-extrabold tracking-tight">{value}</h3>
          {description && (
            <p className="text-xs text-muted mt-2 font-medium">{description}</p>
          )}
        </div>

        {/* Decorative elements */}
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />
      </CardContent>
    </Card>
  );
}
