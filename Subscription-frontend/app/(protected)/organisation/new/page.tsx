'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateOrganisation } from '@/hooks/useOrganisation';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Building2, 
  Mail, 
  Sparkles, 
  ChevronLeft,
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const orgSchema = z.object({
  name: z.string().min(2, { message: "Organisation name must be at least 2 characters" }),
  billingEmail: z.string().email({ message: "Please enter a valid billing email" }),
});

type OrgFormValues = z.infer<typeof orgSchema>;

export default function NewOrganisationPage() {
  const router = useRouter();
  const { user, setAuth } = useAuthStore();
  const { mutateAsync: createOrg, isPending } = useCreateOrganisation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrgFormValues>({
    resolver: zodResolver(orgSchema),
  });

  const onSubmit = async (data: OrgFormValues) => {
    try {
      const newOrg = await createOrg(data);
      
      // Update local state to reflect admin status and org link
      if (user && setAuth) {
        const token = localStorage.getItem('subdub_token') || "";
        setAuth(token, {
          ...user,
          organisationId: newOrg.id,
          role: 'admin'
        });
      }

      toast.success("Organisation created! You are now the admin.");
      router.push('/organisation');
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create organisation");
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <Button variant="ghost" asChild className="mb-4 -ml-2 text-muted hover:text-slate-950 self-start">
          <Link href="/organisation" className="flex items-center gap-1">
            <ChevronLeft size={16} />
            Back
          </Link>
        </Button>
        
        <div className="w-20 h-20 rounded-3xl bg-primary text-white shadow-lg shadow-primary/20 flex items-center justify-center text-white mb-6">
          <Briefcase size={40} />
        </div>
        
        <h1 className="text-3xl font-black tracking-tight mb-2">Build Your Team Space</h1>
        <p className="text-muted font-medium">Create a consolidated billing environment for your business or project.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="rounded-[2rem] border border-border bg-white p-10 shadow-sm shadow-2xl space-y-6 relative overflow-hidden">
           <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl -z-10" />

           <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <Building2 size={14} className="text-primary" />
              Organisation Name
            </Label>
            <Input 
              id="name" 
              placeholder="e.g. Acme Cloud Corp" 
              className="h-12"
              {...register('name')}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="billingEmail" className="flex items-center gap-2">
              <Mail size={14} className="text-primary" />
              Billing Email Address
            </Label>
            <Input 
              id="billingEmail" 
              type="email"
              placeholder="billing@company.com" 
              className="h-12"
              {...register('billingEmail')}
            />
            {errors.billingEmail && <p className="text-xs text-red-500">{errors.billingEmail.message}</p>}
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full bg-primary text-white shadow-lg shadow-primary/20 h-14 rounded-full font-black text-lg gap-2"
              disabled={isPending}
            >
              <Sparkles size={20} />
              {isPending ? "Configuring Space..." : "Launch Organisation"}
            </Button>
            <p className="text-[10px] text-muted text-center mt-4 font-bold uppercase tracking-widest">
              You will automatically become the Admin
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
