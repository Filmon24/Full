'use client';

import React, { useState, useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUserSubscriptions } from '@/hooks/useSubscriptions';
import { 
  formatCurrency, 
  formatDate 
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
import { PlusCircle, Search, Filter, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SubscriptionsPage() {
  const { user } = useAuthStore();
  const { data: subscriptions, isLoading } = useUserSubscriptions(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredSubscriptions = useMemo(() => {
    if (!subscriptions) return [];
    
    return subscriptions.filter(sub => {
      const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || sub.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [subscriptions, searchTerm, statusFilter, categoryFilter]);

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Subscriptions</h1>
          <p className="text-muted font-medium">Manage all your active and past subscriptions in one place.</p>
        </div>
        <Button asChild className="bg-primary text-white shadow-lg shadow-primary/20 rounded-full h-12 px-6 shrink-0">
          <Link href="/subscriptions/new" className="flex items-center gap-2">
            <PlusCircle size={18} />
            <span>New Subscription</span>
          </Link>
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <Input 
            placeholder="Search subscriptions..." 
            className="pl-10 h-12 rounded-[1.5rem] border border-border bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
            <SelectTrigger className="w-[180px] h-12 rounded-[1.5rem] border border-border bg-white shadow-sm font-medium">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-muted" />
                <SelectValue placeholder="All Status" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="canceled">Canceled</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val || 'all')}>
            <SelectTrigger className="w-[180px] h-12 rounded-[1.5rem] border border-border bg-white shadow-sm font-medium">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-muted" />
                <SelectValue placeholder="All Categories" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="entertainment">Entertainment</SelectItem>
              <SelectItem value="education">Education</SelectItem>
              <SelectItem value="productivity">Productivity</SelectItem>
              <SelectItem value="health">Health</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Subscriptions Table */}
      {filteredSubscriptions.length > 0 ? (
        <div className="overflow-hidden rounded-[1.5rem] border border-border bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted font-bold">Service</TableHead>
                <TableHead className="text-muted font-bold">Price</TableHead>
                <TableHead className="text-muted font-bold">Billing</TableHead>
                <TableHead className="text-muted font-bold hidden md:table-cell">Next Renewal</TableHead>
                <TableHead className="text-muted font-bold">Status</TableHead>
                <TableHead className="text-right text-muted font-bold">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubscriptions.map((sub) => (
                <TableRow key={sub.id} className="border-border hover:bg-slate-50 transition-colors cursor-pointer group">
                  <TableCell className="font-bold py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-sm">
                        {sub.name[0].toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span>{sub.name}</span>
                        <span className="text-[10px] uppercase tracking-wider text-muted font-bold md:hidden">
                          Next: {formatDate(sub.renewalDate)}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-bold">
                    {formatCurrency(sub.price, sub.currency)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold capitalize">{sub.frequency}</span>
                      <span className="text-[10px] text-muted truncate max-w-[120px]">{sub.paymentMethod}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{formatDate(sub.renewalDate)}</span>
                      <span className="text-[10px] text-primary font-bold uppercase">
                        Coming up soon
                      </span>
                    </div>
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
      ) : (
        <EmptyState 
          title="No subscriptions found"
          description={searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' 
            ? "No results matching your current filters. Try adjusting them." 
            : "You haven't added any subscriptions yet."}
          action={!searchTerm && statusFilter === 'all' && categoryFilter === 'all' 
            ? { label: "Add Subscription", href: "/subscriptions/new" } 
            : undefined}
        />
      )}
    </div>
  );
}
