'use client';

import React, { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUserSubscriptions } from '@/hooks/useSubscriptions';
import StatsCard from '@/components/shared/StatsCard';
import { 
  CreditCard, 
  Activity, 
  Calendar, 
  TrendingUp,
  PlusCircle,
  ChevronRight
} from 'lucide-react';
import { 
  formatCurrency, 
  toMonthlyEquivalent, 
  daysUntil 
} from '@/lib/utils';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import StatusBadge from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: subscriptions, isLoading } = useUserSubscriptions(user?.id);

  const stats = useMemo(() => {
    if (!subscriptions) return null;

    const totalCount = subscriptions.length;
    const activeCount = subscriptions.filter(s => s.status === 'active').length;
    
    const monthlySpend = subscriptions.reduce((acc, s) => {
      return acc + toMonthlyEquivalent(s.price, s.frequency);
    }, 0);

    const upcomingRenewals = subscriptions.filter(s => {
      const days = daysUntil(s.renewalDate);
      return days >= 0 && days <= 7 && s.status === 'active';
    }).length;

    return {
      totalCount,
      activeCount,
      monthlySpend,
      upcomingRenewals
    };
  }, [subscriptions]);

  if (isLoading) return <LoadingSpinner fullPage />;

  if (!subscriptions || subscriptions.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Dashboard</h1>
          <p className="text-muted">Welcome to SubDub! Get started by adding your first subscription.</p>
        </div>
        <EmptyState 
          title="No subscriptions found"
          description="You haven't added any subscriptions yet. Start tracking your spend today!"
          action={{ label: "Add Subscription", href: "/subscriptions/new" }}
        />
      </div>
    );
  }

  const recentSubscriptions = subscriptions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-10 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Dashboard</h1>
          <p className="text-muted font-medium">Here's what's happening with your subscriptions today.</p>
        </div>
        <Button asChild className="bg-primary text-white shadow-lg shadow-primary/20 rounded-full h-12 px-6">
          <Link href="/subscriptions/new" className="flex items-center gap-2">
            <PlusCircle size={18} />
            <span>Add Subscription</span>
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          label="Total Subscriptions"
          value={stats?.totalCount || 0}
          icon={CreditCard}
          description="Personal and Organisation"
        />
        <StatsCard 
          label="Monthly Spend"
          value={formatCurrency(stats?.monthlySpend || 0, 'USD')}
          icon={TrendingUp}
          trend={{ value: 12, isUp: true }}
          description="Estimated monthly total"
        />
        <StatsCard 
          label="Active Services"
          value={stats?.activeCount || 0}
          icon={Activity}
          description="Currently billing"
        />
        <StatsCard 
          label="Upcoming Renewals"
          value={stats?.upcomingRenewals || 0}
          icon={Calendar}
          description="Within the next 7 days"
          className={stats?.upcomingRenewals ? "ring-2 ring-primary/20" : ""}
        />
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent Subscriptions</h2>
          <Button variant="ghost" asChild className="text-primary font-bold hover:bg-primary/10">
            <Link href="/subscriptions" className="flex items-center gap-1">
              View All <ChevronRight size={16} />
            </Link>
          </Button>
        </div>

        <div className="overflow-hidden rounded-[1.5rem] border border-border bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted font-bold">Name</TableHead>
                <TableHead className="text-muted font-bold">Price</TableHead>
                <TableHead className="text-muted font-bold">Category</TableHead>
                <TableHead className="text-muted font-bold">Status</TableHead>
                <TableHead className="text-right text-muted font-bold">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentSubscriptions.map((sub) => (
                <TableRow key={sub.id} className="border-border hover:bg-slate-50 transition-colors cursor-pointer group">
                  <TableCell className="font-bold py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                        {sub.name[0].toUpperCase()}
                      </div>
                      {sub.name}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(sub.price, sub.currency)}
                    <span className="text-[10px] text-muted ml-1 uppercase">/ {sub.frequency}</span>
                  </TableCell>
                  <TableCell className="capitalize text-muted font-medium text-sm">
                    {sub.category}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={sub.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/subscriptions/${sub.id}`}>
                        <ChevronRight size={18} />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
