import React from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type Status = 'active' | 'inactive' | 'canceled';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const configs: Record<Status, { label: string; className: string; dot: string }> = {
    active: {
      label: 'Active',
      className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      dot: 'bg-emerald-400',
    },
    inactive: {
      label: 'Inactive',
      className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      dot: 'bg-amber-400',
    },
    canceled: {
      label: 'Canceled',
      className: 'bg-red-500/10 text-red-400 border-red-500/20',
      dot: 'bg-red-400',
    },
  };

  const config = configs[status];

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1.5 border capitalize", 
        config.className,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dot)} />
      {config.label}
    </Badge>
  );
}
