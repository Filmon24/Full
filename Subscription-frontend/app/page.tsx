import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Bell, Building2, CheckCircle2, CreditCard, ShieldCheck, Sparkles, WalletCards } from 'lucide-react';

const features = [
  {
    icon: CreditCard,
    title: 'All subscriptions in one place',
    description: 'Track ownership, renewal dates, categories, payment methods, and cost without a noisy spreadsheet.',
  },
  {
    icon: Bell,
    title: 'Renewal reminders',
    description: 'Stay ahead of renewals with automated reminders before a payment is due.',
  },
  {
    icon: Building2,
    title: 'Team-ready billing',
    description: 'Create an organisation workspace for shared services and company subscription visibility.',
  },
];

const metrics = [
  { label: 'Monthly spend', value: '$1,284' },
  { label: 'Active services', value: '28' },
  { label: 'Renewing soon', value: '04' },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
              <WalletCards size={22} />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-950">SubDub</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-muted md:flex">
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#preview" className="transition hover:text-foreground">Dashboard</a>
            <a href="#workflow" className="transition hover:text-foreground">Workflow</a>
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild className="hidden h-10 px-4 text-muted hover:text-foreground sm:inline-flex">
              <Link href="/signin">Sign in</Link>
            </Button>
            <Button asChild className="h-10 rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
              <Link href="/signup" className="flex items-center gap-2">
                Get started <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative px-5 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="absolute inset-x-0 top-0 -z-10 mx-auto h-80 max-w-5xl rounded-full bg-primary/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="text-center lg:text-left">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-sm lg:mx-0">
              <Sparkles size={14} /> Subscription clarity
            </div>
            <h1 className="mx-auto max-w-4xl text-balance text-5xl font-black tracking-[-0.05em] text-slate-950 sm:text-6xl lg:mx-0 lg:text-7xl">
              Manage recurring spend with calm, clear control.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted lg:mx-0">
              SubDub helps individuals and teams understand every renewal, reduce wasted spend, and keep billing decisions visible.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="h-14 w-full rounded-full bg-primary px-8 text-base font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary-hover sm:w-auto">
                <Link href="/signup" className="flex items-center gap-2">
                  Start tracking now <ArrowRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 w-full rounded-full border-border bg-white px-8 text-base font-bold text-slate-900 hover:bg-slate-50 sm:w-auto">
                <Link href="/signin">Open dashboard</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-semibold text-muted lg:justify-start">
              {['No spreadsheets', 'Team workspaces', 'Reminder workflows'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="text-accent" size={17} /> {item}
                </span>
              ))}
            </div>
          </div>

          <div id="preview" className="mx-auto w-full max-w-2xl lg:max-w-none">
            <div className="rounded-[2rem] border border-border bg-white p-3 shadow-2xl shadow-slate-200/80">
              <div className="rounded-[1.5rem] border border-border bg-slate-50 p-5 sm:p-6">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Overview</p>
                    <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">May subscriptions</h2>
                  </div>
                  <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Healthy</div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <div key={metric.label} className="rounded-2xl border border-border bg-white p-4">
                      <p className="text-xs font-semibold text-muted">{metric.label}</p>
                      <p className="mt-3 text-2xl font-black tracking-tight text-slate-950">{metric.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl border border-border bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="font-bold text-slate-950">Upcoming renewals</p>
                    <span className="text-xs font-semibold text-primary">This week</span>
                  </div>
                  {[
                    ['Figma', 'Design', '$15.00', 'Tomorrow'],
                    ['Linear', 'Productivity', '$24.00', 'May 18'],
                    ['Vercel', 'Infrastructure', '$20.00', 'May 21'],
                  ].map(([name, category, price, date]) => (
                    <div key={name} className="flex items-center justify-between border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-sm font-black text-slate-700">{name[0]}</div>
                        <div>
                          <p className="font-bold text-slate-950">{name}</p>
                          <p className="text-xs font-medium text-muted">{category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-950">{price}</p>
                        <p className="text-xs font-medium text-muted">{date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-5 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Focused features</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Everything needed to tame recurring payments.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-black tracking-tight text-slate-950">{feature.title}</h3>
                <p className="mt-3 leading-7 text-muted">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="px-5 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 rounded-[2rem] border border-border bg-slate-950 p-8 text-white shadow-2xl shadow-slate-300/70 md:grid-cols-[0.9fr_1.1fr] md:p-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">Built for action</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Know what renews, who owns it, and what it costs.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Create', 'Add services with renewal date, category, and owner.'],
              ['Monitor', 'See personal and organisation spend in clean dashboards.'],
              ['Remind', 'Use workflow reminders before renewal windows.'],
              ['Decide', 'Cancel, consolidate, or keep subscriptions intentionally.'],
            ].map(([title, description]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <ShieldCheck className="mb-4 text-blue-300" size={22} />
                <h3 className="font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
