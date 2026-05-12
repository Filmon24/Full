'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSubscription } from '@/hooks/useSubscriptions';
import { 
  formatCurrency, 
  formatDate, 
  daysUntil,
  cn 
} from '@/lib/utils';
import StatusBadge from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { 
  ChevronLeft, 
  Calendar, 
  CreditCard, 
  Tag, 
  Clock, 
  AlertCircle,
  Building2,
  Trash2,
  Edit,
  PowerOff
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function SubscriptionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: subscription, isLoading } = useSubscription(params.id as string);

  if (isLoading) return <LoadingSpinner fullPage />;

  if (!subscription) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Subscription Not Found</h1>
        <p className="text-muted mb-8">The subscription you are looking for does not exist or you don't have access.</p>
        <Button asChild className="bg-primary text-white shadow-lg shadow-primary/20 rounded-full">
          <Link href="/subscriptions">Back to List</Link>
        </Button>
      </div>
    );
  }

  const daysLeft = daysUntil(subscription.renewalDate);
  const isUrgent = daysLeft >= 0 && daysLeft <= 3;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-up">
        <div className="space-y-2">
          <Button variant="ghost" asChild className="mb-2 -ml-2 text-muted hover:text-slate-950">
            <Link href="/subscriptions" className="flex items-center gap-1">
              <ChevronLeft size={16} />
              Back to Subscriptions
            </Link>
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center text-white glow">
              <CreditCard size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight">{subscription.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={subscription.status} />
                <Badge variant="outline" className="bg-slate-50 border-border text-muted capitalize">
                  {subscription.category}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="h-12 px-6 rounded-xl border-border hover:bg-slate-50 gap-2 opacity-50 cursor-not-allowed">
                <Edit size={18} />
                <span>Edit</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Coming Soon</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="h-12 px-6 rounded-xl border-red-200 text-red-600 hover:bg-red-50 gap-2 opacity-50 cursor-not-allowed">
                <PowerOff size={18} />
                <span>Cancel</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Coming Soon</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-up delay-100">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Card */}
          <div className="rounded-[2rem] border border-border bg-white p-10 shadow-sm shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <div className="text-right">
                <p className="text-xs font-bold text-muted uppercase tracking-widest mb-1">Total Price</p>
                <p className="text-4xl font-black leading-none">{formatCurrency(subscription.price, subscription.currency)}</p>
                <p className="text-sm font-medium text-primary mt-1">per {subscription.frequency}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-10 mt-6">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-muted">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-1">Start Date</h3>
                    <p className="text-lg font-bold">{formatDate(subscription.startDate)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-muted">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-1">Payment Method</h3>
                    <p className="text-lg font-bold">{subscription.paymentMethod}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-muted">
                    <Tag size={20} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-1">Category</h3>
                    <p className="text-lg font-bold capitalize">{subscription.category}</p>
                  </div>
                </div>

                {subscription.organisationId && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Organisation</h3>
                      <p className="text-lg font-bold">Business Asset</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Timeline / Progress Stub */}
          <div className="rounded-[2rem] border border-border bg-white p-8 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-sm font-bold">Automated Reminders</p>
                <p className="text-xs text-muted">Reminders active for 7, 5, 2, and 1 days before renewal.</p>
              </div>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-emerald-500" />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Renewal Card */}
          <div className={cn(
            "rounded-[2rem] border border-border bg-white p-8 shadow-sm text-center flex flex-col items-center relative overflow-hidden",
            isUrgent ? "ring-2 ring-primary bg-primary/10" : ""
          )}>
            {isUrgent && (
              <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-black px-3 py-1 uppercase tracking-tighter">
                Upcoming
              </div>
            )}
            <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-6">Next Renewal</h3>
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-border flex flex-col items-center justify-center">
                <span className="text-3xl font-black leading-none">{daysLeft < 0 ? 0 : daysLeft}</span>
                <span className="text-[10px] font-bold text-muted uppercase mt-1">Days</span>
              </div>
              {isUrgent && <div className="absolute inset-0 rounded-full glow animate-pulse-glow -z-10" />}
            </div>
            <p className="text-xl font-black mb-1">{formatDate(subscription.renewalDate)}</p>
            <p className="text-sm font-medium text-muted">
              {daysLeft < 0 ? "Renewal missed" : `Renews in ${daysLeft} days`}
            </p>
          </div>

          {/* Risk Alert if expired/inactive */}
          {subscription.status !== 'active' && (
            <div className="p-6 rounded-2xl bg-red-50 border border-red-200 flex flex-col items-center text-center">
              <AlertCircle size={24} className="text-red-600 mb-2" />
              <p className="text-sm font-bold text-red-600 mb-1">Service Inactive</p>
              <p className="text-xs text-muted">This subscription is not currently being tracked for reminders.</p>
            </div>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 h-12 rounded-xl border border-dashed border-red-200 gap-2 opacity-50 cursor-not-allowed">
                <Trash2 size={16} />
                <span>Delete Data</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Coming Soon</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
