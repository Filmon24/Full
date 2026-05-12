'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { getInitials, formatDate, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  LogOut, 
  Settings, 
  Shield, 
  Mail, 
  Calendar,
  Building2,
  ChevronRight,
  Fingerprint
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { signout } = useAuth();

  if (!user) return null;

  const roleColors: Record<string, string> = {
    admin: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    viewer: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    finance: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="mb-10 animate-fade-up">
        <h1 className="text-3xl font-black tracking-tight mb-2">My Profile</h1>
        <p className="text-muted font-medium">Manage your personal identity and account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6 animate-fade-up delay-100">
          {/* Identity Card */}
          <div className="rounded-[2rem] border border-border bg-white p-8 shadow-sm flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-3xl bg-primary text-white shadow-lg shadow-primary/20 flex items-center justify-center text-white text-3xl font-black mb-6">
              {getInitials(user.name)}
            </div>
            <h2 className="text-xl font-black mb-1">{user.name}</h2>
            <p className="text-sm text-muted mb-4">{user.email}</p>
            <Badge variant="outline" className={roleColors[user.role] || ''}>
              {user.role}
            </Badge>

            <div className="w-full h-px bg-slate-50 my-8" />

            <Button 
              variant="outline" 
              className="w-full h-12 rounded-xl text-red-600 border-red-200 hover:bg-red-50 hover:text-red-600 gap-2 mb-4"
              onClick={() => signout()}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </Button>
            
            <p className="text-[10px] text-muted font-bold uppercase tracking-widest">
              Joined {formatDate(user.createdAt)}
            </p>
          </div>

          {/* Security Summary */}
          <div className="rounded-[2rem] border border-border bg-white p-6 shadow-sm">
            <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
              <Shield size={14} className="text-primary" />
              Security Status
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">2FA</span>
                <Badge variant="outline" className="text-[10px] uppercase bg-slate-50">Disabled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">API Tokens</span>
                <span className="text-xs text-muted">0 Active</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6 animate-fade-up delay-200">
          <div className="rounded-[2rem] border border-border bg-white p-10 shadow-sm space-y-10">
            {/* Account Info */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <Fingerprint size={18} />
                <h2 className="font-bold uppercase tracking-widest text-xs">Personal Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-1">Full Name</label>
                  <p className="text-lg font-bold">{user.name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-1">Email Address</label>
                  <p className="text-lg font-bold">{user.email}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-1">Account Role</label>
                  <p className="text-lg font-bold capitalize">{user.role}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-1">Organisation</label>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold">
                      {user.organisationId ? "Business Member" : "Independent"}
                    </p>
                    {user.organisationId && (
                      <Building2 size={16} className="text-primary" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-50" />

            {/* Email Preferences Stub */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <Mail size={18} />
                <h2 className="font-bold uppercase tracking-widest text-xs">Notification Preferences</h2>
              </div>
              
              <div className="space-y-4">
                {[
                  { label: "Renewal Reminders", desc: "Get emails 7, 5, 2, and 1 days before a renewal.", active: true },
                  { label: "Budget Alerts", desc: "Notify me if monthly spend increases by more than 10%.", active: false },
                  { label: "Weekly Summary", desc: "A digest of all upcoming renewals for the next 7 days.", active: false },
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-border group hover:border-primary/20 transition-colors">
                    <div className="max-w-[80%]">
                      <p className="text-sm font-bold">{pref.label}</p>
                      <p className="text-xs text-muted">{pref.desc}</p>
                    </div>
                    <div className={cn(
                      "w-10 h-5 rounded-full relative transition-colors",
                      pref.active ? "bg-primary" : "bg-slate-200"
                    )}>
                      <div className={cn(
                        "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                        pref.active ? "right-1" : "left-1"
                      )} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Button variant="outline" className="w-full h-14 rounded-2xl border-border hover:bg-slate-50 font-bold gap-2">
            <Settings size={18} />
            <span>Update Account Settings</span>
            <ChevronRight size={18} className="ml-auto opacity-50" />
          </Button>
        </div>
      </div>
    </div>
  );
}
