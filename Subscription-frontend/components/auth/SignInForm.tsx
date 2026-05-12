'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

const signinSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

type SignInData = z.infer<typeof signinSchema>;

export default function SignInForm() {
  const { signin } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInData>({
    resolver: zodResolver(signinSchema),
  });

  const onSubmit = async (data: SignInData) => {
    await signin(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 glass-card p-8 border-none shadow-2xl">
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          type="email"
          placeholder="name@example.com"
          {...register('email')}
          className={errors.email ? "border-red-500" : ""}
        />
        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Button variant="link" className="px-0 h-auto text-xs text-primary" type="button">Forgot password?</Button>
        </div>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          {...register('password')}
          className={errors.password ? "border-red-500" : ""}
        />
        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
      </div>

      <Button 
        type="submit" 
        className="w-full gradient-bg glow text-white h-12 rounded-xl font-bold transition-all hover:scale-[1.02]" 
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in..." : "Sign In"}
      </Button>

      <div className="text-center text-sm text-muted mt-6">
        Don't have an account?{' '}
        <Link href="/signup" className="text-primary font-bold hover:underline">
          Create an account
        </Link>
      </div>
    </form>
  );
}
