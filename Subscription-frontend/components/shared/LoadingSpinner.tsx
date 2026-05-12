import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
  fullPage?: boolean;
}

export default function LoadingSpinner({ size = 32, className, fullPage = false }: LoadingSpinnerProps) {
  const content = (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      <Loader2 
        className="text-primary animate-spin" 
        size={size} 
      />
      {fullPage && (
        <p className="mt-4 text-sm font-medium text-muted animate-pulse">Loading SubDub...</p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center z-[9999]">
        {content}
      </div>
    );
  }

  return content;
}
