'use client';

import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { AuthResponse } from '@/types';
import axios from 'axios';

export function useAuth() {
  const router = useRouter();
  const { setAuth, clearAuth } = useAuthStore();

  const signup = async (data: { name: string; email: string; password: string }) => {
    try {
      const res = await api.post<AuthResponse>('/auth/signup', data);
      const { token, user } = res.data.data;
      setAuth(token, user);
      toast.success('Account created! Welcome to SubDub 🎉');
      router.push('/dashboard');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? 'Signup failed. Please try again.');
      } else {
        toast.error('Something went wrong. Please try again.');
      }
      throw err;
    }
  };

  const signin = async (data: { email: string; password: string }) => {
    try {
      const res = await api.post<AuthResponse>('/auth/signin', data);
      const { token, user } = res.data.data;
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      router.push('/dashboard');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message ?? 'Sign in failed. Please try again.');
      } else {
        toast.error('Something went wrong. Please try again.');
      }
      throw err;
    }
  };

  const signout = async () => {
    try {
      await api.post('/auth/signout');
    } catch {
      // stateless — ignore errors
    } finally {
      clearAuth();
      router.push('/signin');
    }
  };

  return { signup, signin, signout };
}
