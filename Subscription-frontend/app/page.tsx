import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CreditCard, Zap, Bell, Users, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Decorative Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] -z-10" />

      {/* Header */}
      <header className="fixed top-0 w-full z-50 backdrop-blur-md border-b border-white/5 bg-background/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center glow transition-transform group-hover:scale-110">
              <CreditCard className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black tracking-tighter gradient-text">SubDub</span>
          </Link>

          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex text-muted hover:text-foreground">
              <Link href="/signin">Sign In</Link>
            </Button>
            <Button asChild className="gradient-bg glow border-none rounded-xl font-bold px-6">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-primary mb-8 animate-fade-up">
            <Zap size={14} fill="currentColor" />
            <span>THE NEXT GEN SUBSCRIPTION MANAGER</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 leading-[1.1] animate-fade-up">
            Master Your Subscriptions <br />
            <span className="gradient-text">Like a Pro.</span>
          </h1>
          
          <p className="text-muted text-lg md:text-xl max-w-3xl mx-auto mb-12 animate-fade-up delay-100">
            Track every penny, get reminders before payments, and manage team billing seamlessly. 
            Stop wasting money on forgotten trials and overlapping services.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up delay-200">
            <Button asChild size="lg" className="gradient-bg glow border-none rounded-2xl font-bold h-16 px-10 text-lg w-full sm:w-auto">
              <Link href="/signup">Start Free Trial</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="glass-card border-white/10 rounded-2xl h-16 px-10 text-lg w-full sm:w-auto hover:bg-white/5">
              <Link href="/signin">Sign In to Dashboard</Link>
            </Button>
          </div>
        </div>

        {/* Mockup Preview Area */}
        <div className="mt-20 max-w-5xl mx-auto relative animate-fade-up delay-300">
          <div className="rounded-3xl border border-white/10 bg-[#12121a] overflow-hidden shadow-[0_0_100px_rgba(108,99,255,0.2)]">
            <div className="flex items-center gap-2 px-4 h-10 bg-white/5 border-b border-white/5">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
            <div className="p-8 aspect-[16/10] flex items-center justify-center">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-40 rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
                ))}
                <div className="md:col-span-3 h-64 rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-32 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              title: "Smart Tracking", 
              desc: "Automated calculation of monthly and yearly spend with frequency conversion.", 
              icon: CreditCard 
            },
            { 
              title: "Renewal Reminders", 
              desc: "Get notified before payments hit your account. No more surprises.", 
              icon: Bell 
            },
            { 
              title: "Team Collaboration", 
              desc: "Organise subscriptions by company or project. Shared visibility for admins.", 
              icon: Users 
            }
          ].map((feature, idx) => (
            <div key={idx} className="glass-card p-10 hover-lift group border-none">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 text-primary group-hover:gradient-bg group-hover:text-white transition-all">
                <feature.icon size={28} />
              </div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-muted leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-muted text-sm">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">SubDub</span>
            <span>© 2026. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="#" className="hover:text-foreground">Terms</Link>
            <Link href="#" className="hover:text-foreground">Privacy</Link>
            <Link href="#" className="hover:text-primary">Twitter</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
