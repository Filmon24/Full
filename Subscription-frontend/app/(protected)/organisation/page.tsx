'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { useOrgSubscriptions, useInviteMember } from '@/hooks/useOrganisation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Building2, 
  PlusCircle, 
  Users, 
  Mail, 
  ShieldCheck, 
  SendHorizontal,
  CreditCard,
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import StatsCard from '@/components/shared/StatsCard';
import { 
  formatCurrency, 
  formatDate,
  toMonthlyEquivalent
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import toast from 'react-hot-toast';

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'viewer', 'finance']),
});

export default function OrganisationPage() {
  const { user } = useAuthStore();
  const { data: subscriptions, isLoading } = useOrgSubscriptions(user?.organisationId);
  const { mutateAsync: inviteMember, isPending: isInviting } = useInviteMember(user?.organisationId);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'viewer' as const }
  });

  const onInvite = async (data: any) => {
    try {
      await inviteMember(data);
      toast.success(`Invitation sent to ${data.email}!`);
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to invite user");
    }
  };

  if (!user?.organisationId) {
    return (
      <div className="max-w-4xl mx-auto py-10">
        <div className="mb-10 text-center animate-fade-up">
          <h1 className="text-4xl font-black tracking-tight mb-4">Organisation Space</h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Scale your subscription management. Create an organisation to share billing visibility and collaborate with your team.
          </p>
        </div>
        <EmptyState 
          icon={Building2}
          title="No Organisation Detected"
          description="It looks like you're operating solo. Creating an organisation upgrades your account to admin status and unlocks team features."
          action={{ label: "Create Organisation", href: "/organisation/new" }}
        />
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner fullPage />;

  const stats = {
    totalCount: subscriptions?.length || 0,
    monthlySpend: subscriptions?.reduce((acc, s) => acc + toMonthlyEquivalent(s.price, s.frequency), 0) || 0,
    activeCount: subscriptions?.filter(s => s.status === 'active').length || 0,
  };

  const isAdmin = user.role === 'admin';

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-primary text-white shadow-lg shadow-primary/20 flex items-center justify-center text-white">
            <Building2 size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">Org Dashboard</h1>
            <div className="flex items-center gap-2 mt-1">
               <Badge className="bg-primary/20 text-primary border-none text-[10px] font-black uppercase px-2 py-0">Company Managed</Badge>
               <span className="text-xs text-muted font-medium">Shared billing space</span>
            </div>
          </div>
        </div>
        <Button asChild className="bg-primary text-white shadow-lg shadow-primary/20 rounded-full h-12 px-6">
          <Link href="/subscriptions/new" className="flex items-center gap-2">
            <PlusCircle size={18} />
            <span>Org Subscription</span>
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-up delay-100">
        <StatsCard 
          label="Org Total Spend" 
          value={formatCurrency(stats.monthlySpend, 'USD')} 
          icon={TrendingUp} 
          description="Consolidated monthly total" 
        />
        <StatsCard 
          label="Org Subscriptions" 
          value={stats.totalCount} 
          icon={CreditCard} 
          description="Shared team services" 
        />
        <StatsCard 
          label="Active Services" 
          value={stats.activeCount} 
          icon={Activity} 
          description="Currently in use" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Table */}
        <div className="lg:col-span-2 space-y-4 animate-fade-up delay-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Consolidated Billing List</h2>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-border bg-white shadow-sm">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted font-bold">Service</TableHead>
                  <TableHead className="text-muted font-bold">Price</TableHead>
                  <TableHead className="text-muted font-bold">Created By</TableHead>
                  <TableHead className="text-muted font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions?.map((sub) => (
                  <TableRow key={sub.id} className="border-border hover:bg-slate-50 transition-colors cursor-pointer group">
                    <TableCell className="font-bold py-4">
                      {sub.name}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(sub.price, sub.currency)}
                    </TableCell>
                    <TableCell className="text-xs text-muted font-bold">
                       {sub.user?.name || "Member"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={sub.status} />
                    </TableCell>
                  </TableRow>
                ))}
                {subscriptions?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-40 text-center text-muted">
                      No organisation subscriptions found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Invite Form */}
        {isAdmin && (
          <div className="lg:col-span-1 animate-fade-up delay-300">
            <div className="rounded-[2rem] border border-border bg-white p-8 shadow-sm space-y-6 sticky top-24">
              <div className="flex items-center gap-2 text-primary">
                <Users size={18} />
                <h2 className="font-bold uppercase tracking-widest text-xs">Invite Member</h2>
              </div>
              
              <p className="text-xs text-muted leading-relaxed">
                Add an existing user to your organisation to sync billing and visibility.
              </p>

              <form onSubmit={handleSubmit(onInvite)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[10px] uppercase font-bold text-muted">Email Address</Label>
                  <Input 
                    id="email" 
                    placeholder="user@example.com" 
                    className="h-11"
                    {...register('email')}
                  />
                  {errors.email && <p className="text-[10px] text-red-500">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role" className="text-[10px] uppercase font-bold text-muted">Acount Role</Label>
                <Select 
                    defaultValue="viewer" 
                    onValueChange={(val) => setValue('role', (val as any) || 'viewer')}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-primary text-white shadow-lg shadow-primary/20 h-11 rounded-xl font-bold gap-2"
                  disabled={isInviting}
                >
                  <SendHorizontal size={16} />
                   {isInviting ? "Inviting..." : "Send Invite"}
                </Button>
              </form>

              <div className="h-px bg-slate-50 w-full" />
              
              <div className="flex items-center gap-2 text-muted">
                <ShieldCheck size={14} className="text-accent" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Access Control Enabled</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
