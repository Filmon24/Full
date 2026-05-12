'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '@/store/authStore';
import { useCreateSubscription } from '@/hooks/useSubscriptions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ChevronLeft, 
  Sparkles,
  CreditCard,
  Calendar,
  Layers,
  Search
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const subscriptionSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  price: z.string().min(1, { message: "Price is required" }),
  currency: z.enum(['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD']),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  category: z.enum(['entertainment', 'education', 'productivity', 'health', 'other']),
  paymentMethod: z.string().min(1, { message: "Payment method is required" }),
  startDate: z.string().min(1, { message: "Start date is required" }),
  organisationId: z.string().optional().nullable(),
});

type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;

export default function NewSubscriptionPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { mutateAsync: createSubscription, isPending } = useCreateSubscription();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SubscriptionFormValues>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      currency: 'USD',
      frequency: 'monthly',
      category: 'entertainment',
      startDate: new Date().toISOString().split('T')[0],
      organisationId: user?.organisationId,
      price: '',
    },
  });

  const onSubmit = async (values: SubscriptionFormValues) => {
    try {
      const data = {
        ...values,
        price: parseFloat(values.price),
      };
      
      const result = await createSubscription(data);
      toast.success(
        <div className="flex flex-col gap-1">
          <span className="font-bold">Subscription created!</span>
          <span className="text-[10px] text-muted">Workflow: {result.workflowRunId}</span>
        </div>,
        { duration: 5000 }
      );
      router.push('/subscriptions');
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create subscription");
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2 text-muted hover:text-slate-950">
          <Link href="/subscriptions" className="flex items-center gap-1">
            <ChevronLeft size={16} />
            Back to Subscriptions
          </Link>
        </Button>
        <h1 className="text-3xl font-black tracking-tight">Add New Subscription</h1>
        <p className="text-muted font-medium">Track your next automated payment with precision.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="rounded-[2rem] border border-border bg-white p-6 shadow-xl shadow-slate-200/70 md:p-10 space-y-8 relative overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10" />

          {/* Section: Basic Info */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles size={18} />
              <h2 className="font-bold uppercase tracking-widest text-xs">Essential Details</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Service Name</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
                  <Input 
                    id="name" 
                    placeholder="e.g. Netflix, Spotify, AWS" 
                    className="pl-10 h-12"
                    {...register('name')} 
                  />
                </div>
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select 
                  defaultValue="entertainment" 
                  onValueChange={(val) => setValue('category', (val as any) || 'entertainment')}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
                    <SelectItem value="entertainment">Entertainment</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="productivity">Productivity</SelectItem>
                    <SelectItem value="health">Health</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-50 w-full" />

          {/* Section: Pricing */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <CreditCard size={18} />
              <h2 className="font-bold uppercase tracking-widest text-xs">Pricing & Frequency</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="price">Amount</Label>
                <Input 
                  id="price" 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00" 
                  className="h-12 font-bold"
                  {...register('price')} 
                />
                {errors.price && <p className="text-xs text-red-500">{errors.price.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select 
                  defaultValue="USD" 
                  onValueChange={(val) => setValue('currency', (val as any) || 'USD')}
                >
                  <SelectTrigger className="h-12 font-bold">
                    <SelectValue placeholder="USD" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="JPY">JPY (¥)</SelectItem>
                    <SelectItem value="AUD">AUD (A$)</SelectItem>
                    <SelectItem value="CAD">CAD (C$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="frequency">Billing Cycle</Label>
                <Select 
                  defaultValue="monthly" 
                  onValueChange={(val) => setValue('frequency', (val as any) || 'monthly')}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select cycle" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-50 w-full" />

          {/* Section: Payment & Date */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Calendar size={18} />
              <h2 className="font-bold uppercase tracking-widest text-xs">Payment & Schedule</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Input 
                  id="paymentMethod" 
                  placeholder="e.g. Visa •••• 4242" 
                  className="h-12"
                  {...register('paymentMethod')} 
                />
                {errors.paymentMethod && <p className="text-xs text-red-500">{errors.paymentMethod.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input 
                  id="startDate" 
                  type="date" 
                  className="h-12"
                  {...register('startDate')} 
                />
                {errors.startDate && <p className="text-xs text-red-500">{errors.startDate.message}</p>}
              </div>
            </div>
          </div>

          {/* Optional: Organisation */}
          {user?.organisationId && (
            <>
              <div className="h-px bg-slate-50 w-full" />
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-primary">
                  <Layers size={18} />
                  <h2 className="font-bold uppercase tracking-widest text-xs">Owner Context</h2>
                </div>
                <div className="p-4 rounded-xl bg-primary/10 border border-primary/10 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Organisation Subscription</p>
                    <p className="text-xs text-muted">This will be visible to all members of your org.</p>
                  </div>
                  <Select 
                    defaultValue={user.organisationId} 
                    onValueChange={(val) => setValue('organisationId', (!val || val === 'personal') ? null : val)}
                  >
                    <SelectTrigger className="w-[180px] h-10 bg-background border-none">
                      <SelectValue placeholder="Personal" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border border-border bg-white shadow-sm">
                      <SelectItem value="personal">Personal</SelectItem>
                      <SelectItem value={user.organisationId}>My Organisation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Button 
            type="submit" 
            className="flex-1 bg-primary text-white shadow-lg shadow-primary/20 h-14 rounded-full font-black text-lg shadow-xl shadow-primary/20"
            disabled={isPending}
          >
            {isPending ? "Configuring reminders..." : "Activate Subscription"}
          </Button>
          <Button 
            type="button" 
            variant="ghost" 
            className="h-14 px-8 rounded-2xl font-bold border border-border"
            onClick={() => router.push('/subscriptions')}
            disabled={isPending}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
